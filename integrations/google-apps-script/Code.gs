/**
 * RİM Akademi — Katılım Formu Apps Script Web App
 *
 * Kurulum adımları için bkz. docs/PARTICIPATION_SETUP.md.
 *
 * Script Properties (Project Settings → Script Properties içinde tanımlanır):
 *   SPREADSHEET_ID      — "RİM Akademi - Katılım Kayıtları" tablosunun ID'si
 *   REGISTRATION_SECRET — Cloudflare Pages'teki GOOGLE_APPS_SCRIPT_SECRET ile
 *                          birebir aynı, uzun ve rastgele bir değer
 *   NOTIFICATION_EMAIL  — (opsiyonel) yeni başvuru bildirimi gidecek adres
 *
 * ÖNEMLİ — senkronizasyon notu: Bu dosya, Cloudflare tarafındaki
 * src/data/registration.ts ve src/lib/registration-schema.ts ile bir "veri
 * sözleşmesi" paylaşır (ALLOWED_EVENT_TITLES, ALLOWED_CONTACT_CHANNELS,
 * ALLOWED_REFERRAL_SOURCES, ALLOWED_AGE_GROUPS, PHONE_PATTERN). Apps Script
 * bu repoyu canlı olarak okuyamadığı için bu listeler MANUEL olarak senkron
 * tutulmalıdır — kaynak taraftaki seçenekler değiştiğinde buradaki listeler
 * de güncellenmeli.
 */

var SHEET_NAME = 'Basvurular';
var TIMEZONE = 'Europe/Istanbul';
var IDEMPOTENCY_CACHE_PREFIX = 'basvuru_';
var IDEMPOTENCY_CACHE_TTL_SECONDS = 6 * 60 * 60; // 6 saat

var MAX_BODY_LENGTH = 10000; // karakter — savunma amaçlı üst sınır
var MAX_FULL_NAME_LENGTH = 80;
var MIN_FULL_NAME_LENGTH = 2;
var MAX_EMAIL_LENGTH = 254;
var MAX_EVENT_SELECTIONS = 8;
var EVENT_TITLES_SEPARATOR = ', ';

// src/data/events.ts + "Henüz karar vermedim" (UNDECIDED_EVENT_OPTION) ile
// birebir eşleşmeli. Cloudflare tarafı (functions/api/register.ts) zaten bu
// listeden türetilmiş bir başlık gönderiyor; burada ikinci, bağımsız bir
// doğrulama katmanı olarak tutuyoruz.
var ALLOWED_EVENT_TITLES = [
  'Tefsir Okumaları',
  'Workshop ve Sanat Atölyesi',
  'Annelere Yönelik Dersler',
  'Çocuklar İçin Okuma Atölyesi',
  'Sosyal Sorumluluk',
  "Kur'an-ı Kerim'i Güzel Okuma Kursu",
  'Film Etkinliği',
  'Henüz karar vermedim',
];

// src/lib/registration-schema.ts içindeki CONTACT_CHANNELS'in "label" değerleri.
var ALLOWED_CONTACT_CHANNELS = ['WhatsApp', 'Telefon', 'E-posta'];

// src/lib/registration-schema.ts içindeki REFERRAL_SOURCES'in "label" değerleri.
var ALLOWED_REFERRAL_SOURCES = ['Instagram', 'Web sitemiz', 'Arkadaş/Tanıdık tavsiyesi', 'Diğer'];
var MAX_REFERRAL_SELECTIONS = 4;

// src/lib/registration-schema.ts içindeki AGE_GROUPS'in "label" değerleri.
var ALLOWED_AGE_GROUPS = ['Çocuk', 'Genç', 'Yetişkin'];

// Cloudflare her zaman normalizePhone() çıktısını (ör. "+90 532 123 45 67")
// gönderir; format bundan sapıyorsa isteği reddederiz.
var PHONE_PATTERN = /^\+90 \d{3} \d{3} \d{2} \d{2}$/;
var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
var IDEMPOTENCY_KEY_PATTERN = /^[A-Za-z0-9_-]{1,100}$/;
var CONTROL_CHAR_PATTERN = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/;

function doPost(e) {
  // 1) Secret + şema doğrulaması HER ZAMAN kilit alınmadan önce yapılır —
  //    geçersiz/kötü niyetli istekler LockService'i hiç meşgul etmez.
  var validation = validateRequest(e);
  if (!validation.ok) {
    return jsonOutput({ ok: false, error: validation.error });
  }
  var body = validation.data;

  var lock = LockService.getScriptLock();
  var lockAcquired = false;
  var result = null;
  var processError = null;

  try {
    // tryLock, waitLock'un aksine zaman aşımında İSTİSNA FIRLATMAZ — boolean
    // döner. Bu yüzden "LockService timeout" senaryosu güvenle ele alınır.
    lockAcquired = lock.tryLock(10000);
    if (!lockAcquired) {
      return jsonOutput({ ok: false, error: 'Sunucu şu anda yoğun, lütfen birkaç saniye sonra tekrar deneyin.' });
    }

    result = processRegistration(body);
  } catch (err) {
    processError = err;
  } finally {
    if (lockAcquired) {
      try {
        // Kilidi serbest bırakmadan ÖNCE tüm Sheets yazmalarının diske
        // işlenmiş olmasını garanti eder (processRegistration içinde flush
        // çağrılıyor) — böylece kilit düşer düşmez başka bir istek aynı
        // idempotency key'i veya başvuru numarasını güvenle kontrol edebilir.
        lock.releaseLock();
      } catch (releaseErr) {
        logError('lock.releaseLock', releaseErr);
      }
    }
  }

  if (processError) {
    logError('processRegistration', processError);
    return jsonOutput({ ok: false, error: 'Başvurunuz kaydedilemedi. Lütfen daha sonra tekrar deneyin.' });
  }

  // E-posta bildirimi, kilit serbest bırakıldıktan SONRA ve yalnızca gerçekten
  // yeni bir satır yazıldıysa gönderilir (idempotent tekrar denemelerde ikinci
  // bir bildirim gitmez, kilidi gereksiz yere uzun tutmaz).
  if (result.isNew) {
    sendNotificationEmailIfConfigured(PropertiesService.getScriptProperties(), result.referenceNumber, result.registeredAt);
  }

  return jsonOutput({ ok: true, referenceNumber: result.referenceNumber });
}

/**
 * Gelen isteğin JSON şemasını, türlerini, uzunluklarını ve secret'ı doğrular.
 * Hiçbir Sheets/Lock işlemi yapmaz — saf, yan etkisiz bir doğrulama katmanı.
 */
function validateRequest(e) {
  if (!e || !e.postData || typeof e.postData.contents !== 'string') {
    return { ok: false, error: 'Geçersiz istek.' };
  }
  if (e.postData.contents.length > MAX_BODY_LENGTH) {
    return { ok: false, error: 'İstek çok büyük.' };
  }

  var body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return { ok: false, error: 'Geçersiz istek gövdesi.' };
  }
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Geçersiz istek gövdesi.' };
  }

  var props = PropertiesService.getScriptProperties();
  var expectedSecret = props.getProperty('REGISTRATION_SECRET');
  if (!expectedSecret || typeof body.secret !== 'string' || body.secret !== expectedSecret) {
    return { ok: false, error: 'Yetkisiz istek.' };
  }

  if (typeof body.idempotencyKey !== 'string' || !IDEMPOTENCY_KEY_PATTERN.test(body.idempotencyKey)) {
    return { ok: false, error: 'Geçersiz idempotency key.' };
  }

  if (typeof body.fullName !== 'string') {
    return { ok: false, error: 'Geçersiz ad soyad.' };
  }
  var fullName = body.fullName.trim();
  if (
    fullName.length < MIN_FULL_NAME_LENGTH ||
    fullName.length > MAX_FULL_NAME_LENGTH ||
    CONTROL_CHAR_PATTERN.test(fullName)
  ) {
    return { ok: false, error: 'Geçersiz ad soyad.' };
  }

  if (typeof body.phone !== 'string' || !PHONE_PATTERN.test(body.phone)) {
    return { ok: false, error: 'Geçersiz telefon numarası.' };
  }

  var email = typeof body.email === 'string' ? body.email.trim() : '';
  if (email && (email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email))) {
    return { ok: false, error: 'Geçersiz e-posta.' };
  }

  // Birden fazla etkinlik, Cloudflare tarafından ", " ile birleştirilmiş tek
  // bir metin olarak gelir (ör. "Tefsir Okumaları, Film Etkinliği").
  if (typeof body.eventTitles !== 'string' || !body.eventTitles) {
    return { ok: false, error: 'Geçersiz etkinlik.' };
  }
  var eventTitleList = body.eventTitles.split(EVENT_TITLES_SEPARATOR);
  if (eventTitleList.length > MAX_EVENT_SELECTIONS) {
    return { ok: false, error: 'Çok fazla etkinlik seçildi.' };
  }
  for (var ti = 0; ti < eventTitleList.length; ti++) {
    if (ALLOWED_EVENT_TITLES.indexOf(eventTitleList[ti]) === -1) {
      return { ok: false, error: 'Geçersiz etkinlik.' };
    }
  }
  if (eventTitleList.indexOf('Henüz karar vermedim') !== -1 && eventTitleList.length > 1) {
    return { ok: false, error: '"Henüz karar vermedim" başka bir etkinlikle birlikte seçilemez.' };
  }

  if (typeof body.contactChannel !== 'string' || ALLOWED_CONTACT_CHANNELS.indexOf(body.contactChannel) === -1) {
    return { ok: false, error: 'Geçersiz iletişim kanalı.' };
  }

  // İletişim kanalı e-posta ise e-posta zorunlu (Cloudflare tarafı bunu zaten
  // doğruluyor; burada bağımsız ikinci bir kontrol).
  if (body.contactChannel === 'E-posta' && !email) {
    return { ok: false, error: 'E-posta iletişim kanalı için e-posta zorunludur.' };
  }

  // Birden fazla kaynak da ", " ile birleştirilmiş tek bir metin olarak gelir.
  if (typeof body.referralSources !== 'string' || !body.referralSources) {
    return { ok: false, error: 'Geçersiz "nasıl haberdar oldunuz" seçimi.' };
  }
  var referralList = body.referralSources.split(EVENT_TITLES_SEPARATOR);
  if (referralList.length > MAX_REFERRAL_SELECTIONS) {
    return { ok: false, error: 'Çok fazla seçim yapıldı.' };
  }
  for (var ri = 0; ri < referralList.length; ri++) {
    if (ALLOWED_REFERRAL_SOURCES.indexOf(referralList[ri]) === -1) {
      return { ok: false, error: 'Geçersiz "nasıl haberdar oldunuz" seçimi.' };
    }
  }

  if (typeof body.ageGroup !== 'string' || ALLOWED_AGE_GROUPS.indexOf(body.ageGroup) === -1) {
    return { ok: false, error: 'Geçersiz yaş grubu.' };
  }

  // Strict boolean — "true" (string), 1, "evet" vb. KABUL EDİLMEZ.
  if (typeof body.futureAnnouncements !== 'boolean') {
    return { ok: false, error: 'Geçersiz duyuru tercihi.' };
  }

  return {
    ok: true,
    data: {
      idempotencyKey: body.idempotencyKey,
      fullName: fullName,
      phone: body.phone,
      email: email,
      eventTitles: body.eventTitles,
      contactChannel: body.contactChannel,
      referralSources: body.referralSources,
      ageGroup: body.ageGroup,
      futureAnnouncements: body.futureAnnouncements,
    },
  };
}

/** Kilit tutulduğu sürece çalışan asıl iş: idempotency kontrolü + Sheets yazımı. */
function processRegistration(body) {
  var cache = CacheService.getScriptCache();
  var cacheKey = IDEMPOTENCY_CACHE_PREFIX + body.idempotencyKey;

  // Cache okuma/yazma hataları (CacheService geçici olarak kullanılamaz
  // olabilir) kaydedilmiş bir başvuruyu ASLA "başarısız" göstermemeli —
  // bu yüzden cache sadece bir hızlandırma katmanı; asıl doğruluk kaynağı
  // her zaman Sheets'in kendisidir (aşağıdaki findByIdempotencyKey).
  var cached = safeCacheGet(cache, cacheKey);
  if (cached) {
    return { referenceNumber: cached, registeredAt: null, isNew: false };
  }

  var props = PropertiesService.getScriptProperties();
  var spreadsheetId = props.getProperty('SPREADSHEET_ID');
  if (!spreadsheetId) {
    throw new Error('SPREADSHEET_ID yapılandırılmamış.');
  }

  var ss = SpreadsheetApp.openById(spreadsheetId);
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    throw new Error('Basvurular sayfası bulunamadı.');
  }

  var existing = findByIdempotencyKey(sheet, body.idempotencyKey);
  if (existing) {
    safeCachePut(cache, cacheKey, existing);
    return { referenceNumber: existing, registeredAt: null, isNew: false };
  }

  var referenceNumber = generateUniqueReferenceNumber(sheet);
  var registeredAt = Utilities.formatDate(new Date(), TIMEZONE, 'dd.MM.yyyy HH:mm');

  var row = sheet.getLastRow() + 1;
  // Telefon sütununu yazmadan ÖNCE metin biçimine zorla — başındaki "+90"
  // veya "0" Sheets tarafından sayı/formül olarak yorumlanıp silinmesin.
  sheet.getRange(row, 4, 1, 1).setNumberFormat('@');

  sheet.getRange(row, 1, 1, 13).setValues([[
    referenceNumber,
    registeredAt,
    sanitizeForSheet(body.fullName),
    body.phone,
    sanitizeForSheet(body.email),
    body.eventTitles,
    body.contactChannel,
    body.futureAnnouncements ? 'Evet' : 'Hayır',
    'Yeni Başvuru',
    '',
    body.idempotencyKey,
    body.referralSources,
    body.ageGroup,
  ]]);

  // Kilit serbest bırakılmadan ÖNCE yazmaların kalıcı olduğundan emin ol —
  // aksi halde aynı anda gelen ikinci bir istek henüz diske işlenmemiş bu
  // satırı göremeyip aynı idempotency key için ikinci bir satır açabilirdi.
  SpreadsheetApp.flush();

  safeCachePut(cache, cacheKey, referenceNumber);

  return { referenceNumber: referenceNumber, registeredAt: registeredAt, isNew: true };
}

function safeCacheGet(cache, key) {
  try {
    return cache.get(key);
  } catch (err) {
    logError('cache.get', err);
    return null;
  }
}

function safeCachePut(cache, key, value) {
  try {
    cache.put(key, value, IDEMPOTENCY_CACHE_TTL_SECONDS);
  } catch (err) {
    // Sheets'e yazma zaten tamamlandı — cache sadece bir optimizasyon,
    // burada hata almak kaydı başarısız yapmaz.
    logError('cache.put', err);
  }
}

function findByIdempotencyKey(sheet, idempotencyKey) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return null;
  var keys = sheet.getRange(2, 11, lastRow - 1, 1).getValues();
  for (var i = 0; i < keys.length; i++) {
    if (keys[i][0] === idempotencyKey) {
      return sheet.getRange(i + 2, 1, 1, 1).getValue();
    }
  }
  return null;
}

/**
 * Başvuru numarası üretir ve (kilit elimizdeyken, yarış durumu olmadan)
 * sütun A'da gerçekten benzersiz olduğunu doğrular. Utilities.getUuid()
 * kriptografik olarak güçlü rastgelelik sağladığından pratikte asla
 * tekrarlanmaz; yine de savunma amaçlı birkaç deneme hakkı tanınır.
 */
function generateUniqueReferenceNumber(sheet) {
  for (var attempt = 0; attempt < 5; attempt++) {
    var candidate = generateReferenceNumber();
    if (!referenceNumberExists(sheet, candidate)) {
      return candidate;
    }
  }
  throw new Error('Benzersiz başvuru numarası üretilemedi.');
}

function generateReferenceNumber() {
  var datePart = Utilities.formatDate(new Date(), TIMEZONE, 'yyyyMMdd');
  var randomPart = Utilities.getUuid().replace(/-/g, '').slice(0, 6).toUpperCase();
  return 'RIM-' + datePart + '-' + randomPart;
}

function referenceNumberExists(sheet, referenceNumber) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return false;
  var values = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (var i = 0; i < values.length; i++) {
    if (values[i][0] === referenceNumber) return true;
  }
  return false;
}

/**
 * Google Sheets formül enjeksiyonuna karşı: hücre değeri = + - @ ile
 * başlıyorsa başına tek tırnak koyarak metin olarak kilitler. Cloudflare
 * tarafı (sanitizeForSheets) zaten aynı korumayı uyguluyor — burası bağımsız
 * bir ikinci katman (Apps Script, çağrıyı yapanın bunu doğru yaptığına
 * körü körüne güvenmez).
 */
function sanitizeForSheet(value) {
  if (typeof value !== 'string' || value === '') return value;
  return /^[=+\-@]/.test(value) ? "'" + value : value;
}

/** Bildirim e-postası başarısız olsa bile kayıt başarılı sayılmaya devam eder. */
function sendNotificationEmailIfConfigured(props, referenceNumber, registeredAt) {
  var notifyTo = props.getProperty('NOTIFICATION_EMAIL');
  if (!notifyTo) return;
  try {
    MailApp.sendEmail({
      to: notifyTo,
      subject: 'RİM Akademi — Yeni katılım başvurusu',
      body:
        'Yeni bir katılım formu başvurusu alındı.\n\n' +
        'Başvuru No: ' + referenceNumber + '\n' +
        'Tarih: ' + registeredAt + '\n\n' +
        'Ayrıntılar için "RİM Akademi - Katılım Kayıtları" tablosuna bakın.',
    });
  } catch (err) {
    // Bildirim gönderilemedi — kayıt zaten tabloya yazıldı, sessizce yut.
    logError('sendNotificationEmail', err);
  }
}

/** Yalnızca hata mesajını ve bağlamını loglar — ASLA kişisel veri (ad, telefon, e-posta) loglamaz. */
function logError(context, err) {
  console.error('[register][' + context + '] ' + (err && err.message ? err.message : err));
}

function jsonOutput(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

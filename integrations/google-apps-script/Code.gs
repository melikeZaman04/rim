/**
 * RİM Akademi — Katılım Formu Apps Script Web App
 *
 * Kurulum adımları için bkz. docs/PARTICIPATION_SETUP.md.
 *
 * Script Properties (Project Settings → Script Properties içinde tanımlanır):
 *   SPREADSHEET_ID     — "RİM Akademi - Katılım Kayıtları" tablosunun ID'si
 *   REGISTRATION_SECRET — Cloudflare Pages'teki GOOGLE_APPS_SCRIPT_SECRET ile
 *                          birebir aynı, uzun ve rastgele bir değer
 *   NOTIFICATION_EMAIL  — (opsiyonel) yeni başvuru bildirimi gidecek adres
 */

var SHEET_NAME = 'Basvurular';
var TIMEZONE = 'Europe/Istanbul';
var IDEMPOTENCY_CACHE_PREFIX = 'basvuru_';
var IDEMPOTENCY_CACHE_TTL_SECONDS = 6 * 60 * 60; // 6 saat

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    var body = JSON.parse(e.postData.contents);

    var props = PropertiesService.getScriptProperties();
    var expectedSecret = props.getProperty('REGISTRATION_SECRET');
    if (!expectedSecret || body.secret !== expectedSecret) {
      return jsonOutput({ ok: false, error: 'Yetkisiz istek.' });
    }

    var missing = [];
    ['idempotencyKey', 'fullName', 'phone', 'eventTitle', 'contactChannel'].forEach(function (key) {
      if (!body[key]) missing.push(key);
    });
    if (missing.length > 0) {
      return jsonOutput({ ok: false, error: 'Eksik alanlar: ' + missing.join(', ') });
    }

    // Idempotency: aynı anahtarla daha önce başarılı bir kayıt oluşturulduysa
    // yeni bir satır açmadan aynı başvuru numarasını döndür (çift tıklama /
    // ağ zaman aşımı sonrası yeniden deneme güvenli olsun diye).
    var cache = CacheService.getScriptCache();
    var cacheKey = IDEMPOTENCY_CACHE_PREFIX + body.idempotencyKey;
    var cached = cache.get(cacheKey);
    if (cached) {
      return jsonOutput({ ok: true, referenceNumber: cached });
    }

    var spreadsheetId = props.getProperty('SPREADSHEET_ID');
    if (!spreadsheetId) {
      return jsonOutput({ ok: false, error: 'Sunucu yapılandırması eksik (SPREADSHEET_ID).' });
    }

    var ss = SpreadsheetApp.openById(spreadsheetId);
    var sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      return jsonOutput({ ok: false, error: 'Basvurular sayfası bulunamadı.' });
    }

    // Sheet içinde de aynı idempotency key varsa (ör. cache süresi dolmuş
    // ama satır zaten yazılmışsa) mevcut başvuru numarasını döndür.
    var existing = findByIdempotencyKey(sheet, body.idempotencyKey);
    if (existing) {
      cache.put(cacheKey, existing, IDEMPOTENCY_CACHE_TTL_SECONDS);
      return jsonOutput({ ok: true, referenceNumber: existing });
    }

    var referenceNumber = generateReferenceNumber(sheet);
    var registeredAt = Utilities.formatDate(new Date(), TIMEZONE, 'dd.MM.yyyy HH:mm');

    var row = sheet.getLastRow() + 1;
    // Telefon sütununu yazmadan ÖNCE metin biçimine zorla — başındaki "+90"
    // veya "0" Sheets tarafından sayı/az formül olarak yorumlanıp silinmesin.
    sheet.getRange(row, 4, 1, 1).setNumberFormat('@');

    sheet.getRange(row, 1, 1, 11).setValues([[
      referenceNumber,
      registeredAt,
      body.fullName,
      body.phone,
      body.email || '',
      body.eventTitle,
      body.contactChannel,
      body.futureAnnouncements ? 'Evet' : 'Hayır',
      'Yeni Başvuru',
      '',
      body.idempotencyKey,
    ]]);

    cache.put(cacheKey, referenceNumber, IDEMPOTENCY_CACHE_TTL_SECONDS);

    sendNotificationEmailIfConfigured(props, referenceNumber, registeredAt);

    return jsonOutput({ ok: true, referenceNumber: referenceNumber });
  } catch (err) {
    return jsonOutput({ ok: false, error: 'Beklenmeyen hata: ' + err.message });
  } finally {
    lock.releaseLock();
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

function generateReferenceNumber(sheet) {
  var datePart = Utilities.formatDate(new Date(), TIMEZONE, 'yyyyMMdd');
  var randomPart = Math.random().toString(36).slice(2, 7).toUpperCase();
  return 'RIM-' + datePart + '-' + randomPart;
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
  }
}

function jsonOutput(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

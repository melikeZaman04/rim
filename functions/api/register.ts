/**
 * Cloudflare Pages Function — POST /api/register
 *
 * Astro/React formu → bu fonksiyon → Google Apps Script Web App → Google Sheets.
 * Tarayıcı Apps Script'e asla doğrudan istek atmaz; GOOGLE_APPS_SCRIPT_URL ve
 * GOOGLE_APPS_SCRIPT_SECRET yalnızca bu sunucu fonksiyonunda, Cloudflare Pages
 * ortam değişkeni olarak saklanır.
 *
 * Sadece POST kabul edilir — diğer HTTP metodları için bu dosyada karşılık
 * gelen onRequestGet/vb. tanımlı olmadığından Cloudflare Pages otomatik olarak
 * 405 döner.
 */
import {
  AGE_GROUPS,
  CONTACT_CHANNELS,
  REFERRAL_SOURCES,
  sanitizeForSheets,
  validateRegistration,
  type RegistrationInput,
} from '../../src/lib/registration-schema';
import {
  UNDECIDED_EVENT_OPTION,
  UNDECIDED_EVENT_VALUE,
  getActiveRegistrationEvents,
  isValidRegistrationEventSlug,
} from '../../src/data/registration';

interface Env {
  GOOGLE_APPS_SCRIPT_URL?: string;
  GOOGLE_APPS_SCRIPT_SECRET?: string;
  TURNSTILE_SECRET_KEY?: string;
  /** Yalnızca yerel geliştirmede .dev.vars içinde "1" olarak ayarlanır. Cloudflare
   *  Pages'te (production ya da preview) ASLA ayarlanmamalıdır. */
  REGISTRATION_MOCK?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

const MAX_BODY_BYTES = 8 * 1024; // 8 KB — form payload'ı için fazlasıyla yeterli
const MIN_SUBMIT_MS = 1800; // formun render'ından sonra bu süreden önce gelen submit şüpheli sayılır

// Tek isolate içinde, en iyi çaba (best-effort) bir hız sınırlama katmanı.
// Bu DURUM KALICI DEĞİLDİR ve farklı Cloudflare edge node'ları arasında paylaşılmaz;
// gerçek korumayı Cloudflare dashboard'daki bir Rate Limiting Rule sağlamalıdır
// (bkz. docs/PARTICIPATION_SETUP.md). Burası yalnızca ek bir savunma katmanıdır.
const lastSeenByIp = new Map<string, number>();
const IP_MIN_INTERVAL_MS = 3000;

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function genReferenceNumber(): string {
  const date = new Date();
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `RIM-${y}${m}${d}-${rand}`;
}

function resolveEventTitle(slug: string): string | undefined {
  if (slug === UNDECIDED_EVENT_VALUE) return UNDECIDED_EVENT_OPTION.title;
  return getActiveRegistrationEvents().find((e) => e.slug === slug)?.title;
}

function resolveChannelLabel(value: string): string | undefined {
  return CONTACT_CHANNELS.find((c) => c.value === value)?.label;
}

function resolveReferralLabel(value: string): string | undefined {
  return REFERRAL_SOURCES.find((r) => r.value === value)?.label;
}

function resolveAgeGroupLabel(value: string): string | undefined {
  return AGE_GROUPS.find((a) => a.value === value)?.label;
}

interface AppsScriptResult {
  ok: boolean;
  referenceNumber?: string;
  error?: string;
}

/**
 * Apps Script Web App'leri POST yanıtlarını 302 ile script.googleusercontent.com'a
 * yönlendirerek sunar; bu yönlendirme linki SÜRELİ bir token taşır ve bazen
 * (ağ gecikmesi, Google tarafındaki geçici yoğunluk) süresi dolup "Sayfa
 * Bulunamadı" gibi geçersiz bir yanıt dönebilir — kalıcı bir bozukluk değil,
 * aralıklı bir zamanlama sorunu. `null` döner (hata fırlatmaz), çağıran taraf
 * bunu bir kez daha deneyebilir.
 */
async function callAppsScript(url: string, body: unknown): Promise<AppsScriptResult | null> {
  try {
    const upstream = await fetch(url, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!upstream.ok) return null;
    return (await upstream.json().catch(() => null)) as AppsScriptResult | null;
  } catch {
    return null;
  }
}

async function verifyTurnstile(token: string, secret: string, ip: string): Promise<boolean> {
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const { request, env } = context;

  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    return jsonResponse(415, { ok: false, error: 'Desteklenmeyen içerik türü.' });
  }

  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader && Number(contentLengthHeader) > MAX_BODY_BYTES) {
    return jsonResponse(413, { ok: false, error: 'İstek çok büyük.' });
  }

  const rawBody = await request.text();
  if (rawBody.length > MAX_BODY_BYTES) {
    return jsonResponse(413, { ok: false, error: 'İstek çok büyük.' });
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return jsonResponse(400, { ok: false, error: 'Geçersiz istek gövdesi.' });
  }

  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';
  const now = Date.now();
  const lastSeen = lastSeenByIp.get(ip);
  lastSeenByIp.set(ip, now);
  if (lastSeen && now - lastSeen < IP_MIN_INTERVAL_MS) {
    return jsonResponse(429, { ok: false, error: 'Çok sık istek gönderildi. Lütfen biraz bekleyin.' });
  }

  const website = typeof payload.website === 'string' ? payload.website : '';
  const renderedAt = typeof payload.renderedAt === 'number' ? payload.renderedAt : 0;
  const idempotencyKey = typeof payload.idempotencyKey === 'string' ? payload.idempotencyKey.slice(0, 100) : '';
  const turnstileToken = typeof payload.turnstileToken === 'string' ? payload.turnstileToken : '';

  // Honeypot veya aşırı hızlı gönderim: botu uyarmadan "başarılı" gibi davran,
  // ama hiçbir şey yazma.
  const looksLikeBot = website.trim().length > 0 || (renderedAt > 0 && now - renderedAt < MIN_SUBMIT_MS);
  if (looksLikeBot) {
    return jsonResponse(200, { ok: true, referenceNumber: genReferenceNumber() });
  }

  const eventSlugs = Array.isArray(payload.eventSlugs)
    ? payload.eventSlugs.filter((s): s is string => typeof s === 'string')
    : [];
  const referralSources = Array.isArray(payload.referralSources)
    ? payload.referralSources.filter((s): s is string => typeof s === 'string')
    : [];

  const input: RegistrationInput = {
    fullName: typeof payload.fullName === 'string' ? payload.fullName : '',
    phone: typeof payload.phone === 'string' ? payload.phone : '',
    email: typeof payload.email === 'string' ? payload.email : '',
    eventSlugs,
    contactChannel: (typeof payload.contactChannel === 'string' ? payload.contactChannel : '') as RegistrationInput['contactChannel'],
    referralSources,
    ageGroup: (typeof payload.ageGroup === 'string' ? payload.ageGroup : '') as RegistrationInput['ageGroup'],
    futureAnnouncements: payload.futureAnnouncements === true,
    website,
    idempotencyKey,
  };

  const result = validateRegistration(input, (slug) => isValidRegistrationEventSlug(slug));
  if (!result.ok || !result.normalized) {
    return jsonResponse(400, { ok: false, error: 'Form alanlarında hata var.', fieldErrors: result.errors });
  }

  // "Henüz karar vermedim" diğer gerçek etkinliklerle birlikte seçilemez —
  // arayüz bunu zaten engelliyor, burası ikinci bir güvence katmanı.
  if (result.normalized.eventSlugs.includes(UNDECIDED_EVENT_VALUE) && result.normalized.eventSlugs.length > 1) {
    return jsonResponse(400, {
      ok: false,
      error: 'Form alanlarında hata var.',
      fieldErrors: { eventSlugs: '"Henüz karar vermedim" başka bir etkinlikle birlikte seçilemez.' },
    });
  }

  if (!idempotencyKey) {
    return jsonResponse(400, { ok: false, error: 'Geçersiz istek.' });
  }

  const mockMode = env.REGISTRATION_MOCK === '1';

  if (!mockMode) {
    if (!env.GOOGLE_APPS_SCRIPT_URL || !env.GOOGLE_APPS_SCRIPT_SECRET || !env.TURNSTILE_SECRET_KEY) {
      console.error('[register] eksik ortam değişkeni(leri) — kayıt reddedildi');
      return jsonResponse(500, { ok: false, error: 'Sunucu şu anda başvuruları kabul edemiyor. Lütfen daha sonra tekrar deneyin.' });
    }

    if (!turnstileToken || !(await verifyTurnstile(turnstileToken, env.TURNSTILE_SECRET_KEY, ip))) {
      return jsonResponse(403, { ok: false, error: 'Güvenlik doğrulaması tamamlanamadı. Lütfen sayfayı yenileyip tekrar deneyin.' });
    }
  }

  const eventTitles = result.normalized.eventSlugs
    .map((slug) => resolveEventTitle(slug) ?? slug)
    .join(', ');
  const channelLabel = resolveChannelLabel(result.normalized.contactChannel) ?? result.normalized.contactChannel;
  const referralLabels = result.normalized.referralSources
    .map((v) => resolveReferralLabel(v) ?? v)
    .join(', ');
  const ageGroupLabel = resolveAgeGroupLabel(result.normalized.ageGroup) ?? result.normalized.ageGroup;

  if (mockMode) {
    console.log('[register] mock mode: kayıt doğrulandı, Google Sheets\'e yazılmadı');
    return jsonResponse(200, { ok: true, referenceNumber: genReferenceNumber(), mock: true });
  }

  const appsScriptBody = {
    secret: env.GOOGLE_APPS_SCRIPT_SECRET,
    idempotencyKey,
    fullName: sanitizeForSheets(result.normalized.fullName),
    phone: result.normalized.phone,
    email: sanitizeForSheets(result.normalized.email),
    eventTitles,
    contactChannel: channelLabel,
    referralSources: referralLabels,
    ageGroup: ageGroupLabel,
    futureAnnouncements: result.normalized.futureAnnouncements,
  };

  let upstreamData = await callAppsScript(env.GOOGLE_APPS_SCRIPT_URL!, appsScriptBody);
  if (!upstreamData) {
    // İlk deneme, Apps Script'in süreli yönlendirme token'ı yüzünden
    // başarısız olmuş olabilir — idempotency key aynı kaldığı için bu ikinci
    // deneme Sheets'te ASLA çift satır oluşturmaz (Code.gs bunu garanti eder).
    console.error('[register] Apps Script ilk denemede geçersiz yanıt verdi, tekrar deneniyor');
    upstreamData = await callAppsScript(env.GOOGLE_APPS_SCRIPT_URL!, appsScriptBody);
  }

  if (!upstreamData?.ok || !upstreamData.referenceNumber) {
    console.error('[register] Apps Script başarısız yanıt', upstreamData?.error);
    return jsonResponse(502, { ok: false, error: 'Başvurunuz kaydedilemedi. Lütfen daha sonra tekrar deneyin.' });
  }

  return jsonResponse(200, { ok: true, referenceNumber: upstreamData.referenceNumber });
}

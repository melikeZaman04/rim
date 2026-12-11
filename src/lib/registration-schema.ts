/**
 * Katılım formu doğrulama kuralları. Hem istemci (ParticipationForm.tsx) hem de
 * sunucu (functions/api/register.ts) bu dosyayı kullanır — tek doğruluk kaynağı
 * sunucudaki kullanım olsa da, aynı kurallar istemcide anlık geri bildirim için
 * de çalışır. Framework'ten bağımsız, saf TypeScript.
 */

export type ContactChannel = 'whatsapp' | 'telefon' | 'eposta';

export const CONTACT_CHANNELS: { value: ContactChannel; label: string }[] = [
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'telefon', label: 'Telefon' },
  { value: 'eposta', label: 'E-posta' },
];

export type ReferralSource = 'instagram' | 'website' | 'referral' | 'other';

export const REFERRAL_SOURCES: { value: ReferralSource; label: string }[] = [
  { value: 'instagram', label: 'Instagram' },
  { value: 'website', label: 'Web sitemiz' },
  { value: 'referral', label: 'Arkadaş/Tanıdık tavsiyesi' },
  { value: 'other', label: 'Diğer' },
];

export type AgeGroup = 'child' | 'youth' | 'adult';

export const AGE_GROUPS: { value: AgeGroup; label: string }[] = [
  { value: 'child', label: 'Çocuk' },
  { value: 'youth', label: 'Genç' },
  { value: 'adult', label: 'Yetişkin' },
];

export interface RegistrationInput {
  fullName: string;
  phone: string;
  email: string;
  /** Birden fazla etkinlik/atölye seçilebilir. */
  eventSlugs: string[];
  contactChannel: ContactChannel | '';
  /** Birden fazla kaynak seçilebilir. */
  referralSources: string[];
  ageGroup: AgeGroup | '';
  futureAnnouncements: boolean;
  /** Honeypot alanı — görünmez, dolu gelirse spam sayılır. */
  website: string;
  idempotencyKey: string;
}

export interface FieldErrors {
  fullName?: string;
  phone?: string;
  email?: string;
  eventSlugs?: string;
  contactChannel?: string;
  referralSources?: string;
  ageGroup?: string;
}

export const MAX_EVENT_SELECTIONS = 8;

const NAME_PATTERN = /^[A-Za-zÇçĞğİıÖöŞşÜü\s'.-]+$/;

export function validateFullName(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return 'Ad soyad zorunludur.';
  if (trimmed.length < 3) return 'Ad soyad çok kısa.';
  if (trimmed.length > 80) return 'Ad soyad çok uzun.';
  if (!NAME_PATTERN.test(trimmed)) return 'Ad soyad yalnızca harf içerebilir.';
  if (!trimmed.includes(' ')) return 'Lütfen ad ve soyadınızı birlikte yazın.';
  return undefined;
}

/**
 * TR telefon numaralarını kabul eder: +905XXXXXXXXX, 05XXXXXXXXX, 5XXXXXXXXX
 * (boşluk, tire ve parantez göz ardı edilir). Geçerliyse normalize edilmiş
 * "+90 5XX XXX XX XX" biçimini döndürür.
 */
export function normalizePhone(raw: string): string | undefined {
  const digits = raw.replace(/[\s().-]/g, '');
  let national: string | undefined;

  if (/^\+905\d{9}$/.test(digits)) national = digits.slice(3);
  else if (/^905\d{9}$/.test(digits)) national = digits.slice(2);
  else if (/^05\d{9}$/.test(digits)) national = digits.slice(1);
  else if (/^5\d{9}$/.test(digits)) national = digits;

  if (!national) return undefined;
  return `+90 ${national.slice(0, 3)} ${national.slice(3, 6)} ${national.slice(6, 8)} ${national.slice(8, 10)}`;
}

export function validatePhone(value: string): string | undefined {
  if (!value.trim()) return 'Telefon / WhatsApp zorunludur.';
  if (!normalizePhone(value)) return 'Geçerli bir Türkiye telefon numarası girin (ör. 05XX XXX XX XX).';
  return undefined;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(value: string, required: boolean): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return required ? 'Bu iletişim kanalını seçtiğiniz için e-posta zorunludur.' : undefined;
  if (trimmed.length > 254 || !EMAIL_PATTERN.test(trimmed)) return 'Geçerli bir e-posta adresi girin.';
  return undefined;
}

export function validateContactChannel(value: string): string | undefined {
  if (!value) return 'Bir iletişim kanalı seçin.';
  if (!CONTACT_CHANNELS.some((c) => c.value === value)) return 'Geçersiz iletişim kanalı.';
  return undefined;
}

export function validateReferralSources(values: string[]): string | undefined {
  if (!Array.isArray(values) || values.length === 0) return 'En az bir seçenek işaretleyin.';
  if (values.some((v) => typeof v !== 'string' || !REFERRAL_SOURCES.some((r) => r.value === v))) {
    return 'Geçersiz seçim.';
  }
  if (new Set(values).size !== values.length) return 'Aynı seçenek birden fazla kez işaretlenemez.';
  return undefined;
}

export function validateAgeGroup(value: string): string | undefined {
  if (!value) return 'Bir yaş grubu seçin.';
  if (!AGE_GROUPS.some((a) => a.value === value)) return 'Geçersiz yaş grubu.';
  return undefined;
}

export interface ValidationResult {
  ok: boolean;
  errors: FieldErrors;
  normalized?: {
    fullName: string;
    phone: string;
    email: string;
    eventSlugs: string[];
    contactChannel: ContactChannel;
    referralSources: string[];
    ageGroup: AgeGroup;
    futureAnnouncements: boolean;
  };
}

export function validateEventSlugs(eventSlugs: string[], isValidEventSlug: (slug: string) => boolean): string | undefined {
  if (!Array.isArray(eventSlugs) || eventSlugs.length === 0) return 'En az bir etkinlik seçin.';
  if (eventSlugs.length > MAX_EVENT_SELECTIONS) return 'Çok fazla etkinlik seçildi.';
  if (eventSlugs.some((s) => typeof s !== 'string' || !isValidEventSlug(s))) return 'Geçersiz etkinlik seçimi.';
  if (new Set(eventSlugs).size !== eventSlugs.length) return 'Aynı etkinlik birden fazla kez seçilemez.';
  return undefined;
}

/**
 * Tam doğrulama. `isValidEventSlug` çağıran taraf verir (istemci ve sunucu
 * farklı "aktif etkinlik" kümelerine bakabilir — sunucu her zaman en güncel
 * kümeyi kullanmalıdır).
 */
export function validateRegistration(
  input: RegistrationInput,
  isValidEventSlug: (slug: string) => boolean,
): ValidationResult {
  const errors: FieldErrors = {};

  const nameError = validateFullName(input.fullName);
  if (nameError) errors.fullName = nameError;

  const phoneError = validatePhone(input.phone);
  if (phoneError) errors.phone = phoneError;

  const channelError = validateContactChannel(input.contactChannel);
  if (channelError) errors.contactChannel = channelError;

  const emailRequired = input.contactChannel === 'eposta';
  const emailError = validateEmail(input.email, emailRequired);
  if (emailError) errors.email = emailError;

  const eventError = validateEventSlugs(input.eventSlugs, isValidEventSlug);
  if (eventError) errors.eventSlugs = eventError;

  const referralError = validateReferralSources(input.referralSources);
  if (referralError) errors.referralSources = referralError;

  const ageGroupError = validateAgeGroup(input.ageGroup);
  if (ageGroupError) errors.ageGroup = ageGroupError;

  const ok = Object.keys(errors).length === 0;
  if (!ok) return { ok, errors };

  const phone = normalizePhone(input.phone)!;

  return {
    ok,
    errors,
    normalized: {
      fullName: input.fullName.trim().replace(/\s+/g, ' '),
      phone,
      email: input.email.trim(),
      eventSlugs: input.eventSlugs,
      contactChannel: input.contactChannel as ContactChannel,
      referralSources: input.referralSources,
      ageGroup: input.ageGroup as AgeGroup,
      futureAnnouncements: input.futureAnnouncements,
    },
  };
}

/**
 * Google Sheets formül enjeksiyonuna karşı: hücre değeri = + - @ ile
 * başlıyorsa başına tek tırnak koyarak metin olarak kilitler. (Apps Script
 * tarafında serbest metin sütunları için kullanılır; telefon sütunu kendi
 * format kuralıyla — setNumberFormat('@') — korunur, burada dokunulmaz.)
 */
export function sanitizeForSheets(value: string): string {
  return /^[=+\-@]/.test(value) ? `'${value}` : value;
}

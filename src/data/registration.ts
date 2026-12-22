import { events, type RimEvent } from './events';
import { programs, toISO } from './schedule';

export interface RegistrationEventOption {
  slug: string;
  title: string;
}

/** Bugünden itibaren bir programın hâlâ aktif sayılıp sayılmayacağını belirler. */
function isProgramStillActive(programId: string, today: Date): boolean {
  const program = programs.find((p) => p.id === programId);
  if (!program) return false;
  if (program.repeat.type === 'dates') {
    const todayIso = toISO(today);
    return program.repeat.dates.some((d) => d >= todayIso);
  }
  // 'daily' | 'weekly' | 'monthly-last-weekday' — tekrar eden programlar süresiz aktif kabul edilir.
  return true;
}

/**
 * Kayıt alınabilecek etkinlikler: her event, ya aktif bir programa bağlıdır ya
 * da (Sosyal Sorumluluk gibi) sürekli bir çalışmadır. `registrable: false`
 * işaretli etkinlikler (ör. dışarıdan kayıt alınmayan, kontenjanı dolu
 * çalışmalar) site genelinde görünmeye devam eder ama bu listede yer almaz —
 * yani katılım formunda seçilemezler.
 */
export function getActiveRegistrationEvents(today: Date = new Date()): RegistrationEventOption[] {
  return events
    .filter((e: RimEvent) => e.registrable !== false)
    .filter((e: RimEvent) => (e.programId ? isProgramStillActive(e.programId, today) : true))
    .map((e) => ({ slug: e.slug, title: e.title }));
}

export const UNDECIDED_EVENT_VALUE = 'henuz-karar-vermedim';

export const UNDECIDED_EVENT_OPTION: RegistrationEventOption = {
  slug: UNDECIDED_EVENT_VALUE,
  title: 'Henüz karar vermedim',
};

/**
 * URL'den gelen ?etkinlik= değerini doğrular. events.slug veya schedule.programId
 * eşleşmesi kabul edilir (ör. hem events.slug 'cocuk-okuma-atolyesi' hem
 * schedule.programId 'cocuk-okuma' aynı etkinliğe erişir).
 * Geçersiz veya artık aktif olmayan bir değer sessizce yok sayılır (seçim boş kalır).
 */
export function resolveEventParam(raw: string | null | undefined, today: Date = new Date()): string | undefined {
  if (!raw) return undefined;
  const active = getActiveRegistrationEvents(today);
  const bySlug = active.find((e) => e.slug === raw);
  if (bySlug) return bySlug.slug;

  const event = events.find((e) => e.programId === raw);
  if (event && active.some((e) => e.slug === event.slug)) return event.slug;

  return undefined;
}

export function isValidRegistrationEventSlug(slug: string, today: Date = new Date()): boolean {
  if (slug === UNDECIDED_EVENT_VALUE) return true;
  return getActiveRegistrationEvents(today).some((e) => e.slug === slug);
}

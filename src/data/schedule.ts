export type ProgramKind = 'Ders' | 'Atölye' | 'Buluşma';

/** Tekrar kuralı. ISO gün numarası: 1 = Pazartesi … 7 = Pazar */
export type Repeat =
  | { type: 'daily' }
  | { type: 'weekly'; weekday: number }
  /** Her ayın son <weekday> günü — ör. son Cumartesi */
  | { type: 'monthly-last-weekday'; weekday: number }
  /** Yalnızca belirlenen tarihlerde: 'YYYY-MM-DD' */
  | { type: 'dates'; dates: string[] };

export interface Program {
  id: string;
  title: string;
  /** Örn. '19.00'. Sayıya çevrilemeyen ifadeler sıralamada günün sonuna düşer. */
  time: string;
  /** İnsan diliyle tekrar ifadesi — listede bu yazılır. */
  when: string;
  kind: ProgramKind;
  repeat: Repeat;
  description?: string;
}

// RİM Akademi haftalık/dönemlik programı.
export const programs: Program[] = [
  {
    id: 'kuran-kursu',
    title: "Kur'an-ı Kerim'i Güzel Okuma Kursu",
    time: '15.00',
    when: 'Günlük',
    kind: 'Ders',
    repeat: { type: 'daily' },
    description: 'Her gün devam eden, seviye gözetmeksizin herkese açık okuma dersi.',
  },
  {
    id: 'tefsir-okumalari',
    title: 'Tefsir Okumaları',
    time: '19.00',
    when: 'Pazartesi',
    kind: 'Ders',
    repeat: { type: 'weekly', weekday: 1 },
    description:
      "Kur'an'ı ayetlerin iniş bağlamı ve tefsirlerin ışığında birlikte okuyup anlamaya çalıştığımız ders halkası.",
  },
  {
    id: 'anneler-dersleri',
    title: 'Annelere Yönelik Dersler',
    time: '13.30',
    when: 'Perşembe',
    kind: 'Ders',
    repeat: { type: 'weekly', weekday: 4 },
    description: 'Annelerin kendilerine ayırdıkları, sohbet ve ders bir arada geçen buluşma.',
  },
  {
    id: 'workshop',
    title: 'Workshop ve Sanat Atölyelerimiz',
    time: '19.00',
    when: 'Cumartesi',
    kind: 'Atölye',
    repeat: { type: 'weekly', weekday: 6 },
    description: 'Elimizle ürettiğimiz, birlikte öğrendiğimiz yaratıcı atölye çalışması.',
  },
  {
    id: 'cocuk-okuma',
    title: 'Çocuklar İçin Okuma Atölyesi',
    time: '10.30',
    when: 'Cumartesi · iki haftada bir',
    kind: 'Atölye',
    repeat: {
      type: 'dates',
      dates: ['2026-12-12', '2026-12-26', '2027-01-09', '2027-01-23'],
    },
    description: 'Çocuklarla birlikte okuduğumuz, dinlediğimiz ve konuştuğumuz atölye.',
  },
  {
    id: 'film-aksami',
    title: 'Film Etkinliği',
    time: '19.00',
    when: 'Cumartesi · ayın sonu',
    kind: 'Buluşma',
    repeat: { type: 'monthly-last-weekday', weekday: 6 },
    description: 'Ayı birlikte kapattığımız film gösterimi ve ardından sohbet.',
  },
];

/* ---------- tarih yardımcıları ---------- */

export const toISO = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const fromISO = (iso: string): Date => new Date(`${iso}T00:00:00`);

/** JS getDay() (0 = Pazar) yerine ISO gün numarası (1 = Pazartesi … 7 = Pazar) */
export const isoWeekday = (d: Date): number => d.getDay() || 7;

/** Verilen tarihin içinde bulunduğu haftanın Pazartesi'si */
export function startOfWeek(d: Date): Date {
  const out = new Date(d);
  out.setHours(0, 0, 0, 0);
  out.setDate(out.getDate() - (isoWeekday(out) - 1));
  return out;
}

/** Tarih, ayının son <weekday> günü mü? */
function isLastWeekdayOfMonth(d: Date, weekday: number): boolean {
  if (isoWeekday(d) !== weekday) return false;
  const next = new Date(d);
  next.setDate(next.getDate() + 7);
  return next.getMonth() !== d.getMonth();
}

/** Program o gün yapılıyor mu? */
export function occursOn(program: Program, day: Date): boolean {
  const r = program.repeat;
  switch (r.type) {
    case 'daily':
      return true;
    case 'weekly':
      return isoWeekday(day) === r.weekday;
    case 'monthly-last-weekday':
      return isLastWeekdayOfMonth(day, r.weekday);
    case 'dates':
      return r.dates.includes(toISO(day));
  }
}

export interface Occurrence {
  date: string;
  program: Program;
}

/** '19.00' → 1140. Sayıya çevrilemeyen ifadeler günün sonuna düşer. */
export function minutesOfDay(time: string): number {
  const m = /^(\d{1,2})[.:](\d{2})$/.exec(time.trim());
  return m ? Number(m[1]) * 60 + Number(m[2]) : 24 * 60;
}

/** `from` gününden itibaren `days` gün içindeki tüm program tekrarları, tarih ve saat sırasıyla. */
export function occurrences(from: Date, days: number): Occurrence[] {
  const start = new Date(from);
  start.setHours(0, 0, 0, 0);
  const out: Occurrence[] = [];

  for (let i = 0; i < days; i++) {
    const day = new Date(start);
    day.setDate(day.getDate() + i);
    const iso = toISO(day);
    const ofDay = programs.filter((program) => occursOn(program, day));
    ofDay.sort((a, b) => minutesOfDay(a.time) - minutesOfDay(b.time));
    for (const program of ofDay) out.push({ date: iso, program });
  }
  return out;
}

/* ---------- biçimlendirme ---------- */

const fmt = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('tr-TR', opts);

const dayFmt = fmt({ day: '2-digit' });
const monthFmt = fmt({ month: 'short' });
const weekdayFmt = fmt({ weekday: 'long' });
const longFmt = fmt({ day: 'numeric', month: 'long', year: 'numeric' });

export function formatDateParts(iso: string) {
  const d = fromISO(iso);
  return {
    day: dayFmt.format(d),
    month: monthFmt.format(d).replace('.', ''),
    weekday: weekdayFmt.format(d),
    long: longFmt.format(d),
  };
}

export const WEEKDAY_SHORT = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'];

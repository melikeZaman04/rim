import { useEffect, useMemo, useState } from 'react';
import {
  WEEKDAY_SHORT,
  formatDateParts,
  occurrences,
  occursOn,
  programs,
  startOfWeek,
  toISO,
  minutesOfDay,
} from '../../data/schedule';
import './ProgramWeek.css';

const DAY_MS = 86400000;

export default function ProgramWeek() {
  // Tarih hesapları tarayıcıda yapılır: site yeniden derlenmese de hafta doğru kalır.
  const [today, setToday] = useState<Date | null>(null);
  const [weekStart, setWeekStart] = useState<Date | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    setToday(now);
    setWeekStart(startOfWeek(now));
    setSelected(toISO(now));
  }, []);

  const days = useMemo(() => {
    if (!weekStart) return [];
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(weekStart.getTime() + i * DAY_MS);
      return {
        date: d,
        iso: toISO(d),
        count: programs.filter((p) => occursOn(p, d)).length,
      };
    });
  }, [weekStart]);

  const ofDay = useMemo(() => {
    if (!selected) return [];
    const d = new Date(`${selected}T00:00:00`);
    return programs
      .filter((p) => occursOn(p, d))
      .sort((a, b) => minutesOfDay(a.time) - minutesOfDay(b.time));
  }, [selected]);

  const shiftWeek = (weeks: number) => {
    if (!weekStart) return;
    const next = new Date(weekStart.getTime() + weeks * 7 * DAY_MS);
    setWeekStart(next);
    setSelected(toISO(next));
  };

  const rangeLabel = () => {
    if (!weekStart) return ' ';
    const end = new Date(weekStart.getTime() + 6 * DAY_MS);
    const a = formatDateParts(toISO(weekStart));
    const b = formatDateParts(toISO(end));
    return `${a.day} ${a.month} – ${b.day} ${b.month} ${end.getFullYear()}`;
  };

  return (
    <div className="week">
      <div className="week__head">
        <button type="button" className="week__nav" onClick={() => shiftWeek(-1)} aria-label="Önceki hafta">
          ←
        </button>
        <p className="week__range">{rangeLabel()}</p>
        <button type="button" className="week__nav" onClick={() => shiftWeek(1)} aria-label="Sonraki hafta">
          →
        </button>
      </div>

      <div className="week__days" role="group" aria-label="Haftanın günleri">
        {days.length > 0
          ? days.map((d, i) => (
              <button
                key={d.iso}
                type="button"
                aria-pressed={selected === d.iso}
                className={`week__day${today && d.iso === toISO(today) ? ' is-today' : ''}`}
                onClick={() => setSelected(d.iso)}
              >
                <span className="week__dow">{WEEKDAY_SHORT[i]}</span>
                <b>{d.date.getDate()}</b>
                <span className="week__count">{d.count ? `${d.count} etkinlik` : '—'}</span>
              </button>
            ))
          : WEEKDAY_SHORT.map((w) => (
              <span key={w} className="week__day is-skeleton" aria-hidden="true">
                <span className="week__dow">{w}</span>
              </span>
            ))}
      </div>

      <p className="week__date">{selected ? formatDateParts(selected).long + ' ' + formatDateParts(selected).weekday : ' '}</p>

      {ofDay.length > 0 ? (
        <ul className="week__list">
          {ofDay.map((p) => (
            <li key={p.id} className="lesson">
              <time className="lesson__time">{p.time}</time>
              <div>
                <p className="eyebrow lesson__kind">{p.kind}</p>
                <h3 className="lesson__title">{p.title}</h3>
                {p.description && <p className="lesson__desc">{p.description}</p>}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="week__empty">{selected ? 'Bu gün için planlanmış bir program yok.' : ' '}</p>
      )}
    </div>
  );
}

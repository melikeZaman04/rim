/**
 * Katılım formuna özel outline ikon seti. AGENTS.md'nin genel "dekoratif ikon
 * yok" kuralına bilinçli bir istisna: referans görsel bu alanları açıkça
 * istiyor. Teknik spesifikasyon yine de korunur: 24x24, fill:none,
 * currentColor, 1.5px çizgi, yuvarlak uç/birleşim, aria-hidden (yanında her
 * zaman gerçek bir <label> vardır).
 */
import type { SVGProps } from 'react';

const base: SVGProps<SVGSVGElement> = {
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

export function UserIcon() {
  return (
    <svg {...base}>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M4.5 20c1.4-3.6 4.4-5.5 7.5-5.5s6.1 1.9 7.5 5.5" />
    </svg>
  );
}

export function PhoneIcon() {
  return (
    <svg {...base}>
      <path d="M7.2 3.5c.6 0 1.1.4 1.3 1l1 2.6c.2.5 0 1.1-.4 1.5l-1.3 1.2c.9 2 2.5 3.6 4.5 4.5l1.2-1.3c.4-.4 1-.5 1.5-.4l2.6 1c.6.2 1 .7 1 1.3v2.3c0 .9-.8 1.6-1.7 1.5-7-.7-12.5-6.2-13.2-13.2-.1-.9.6-1.7 1.5-1.7Z" />
    </svg>
  );
}

export function MailIcon() {
  return (
    <svg {...base}>
      <rect x="3.5" y="5.5" width="17" height="13" rx="1.5" />
      <path d="M4.5 6.5 12 12.5l7.5-6" />
    </svg>
  );
}

export function CalendarIcon() {
  return (
    <svg {...base}>
      <rect x="3.5" y="5" width="17" height="15" rx="1.5" />
      <path d="M3.5 9.5h17M8 3.5v3M16 3.5v3" />
    </svg>
  );
}

export function SendIcon() {
  return (
    <svg {...base} width={18} height={18}>
      <path d="M20 4 10.5 13.5M20 4 13.5 20l-3-6.5L4 10.5Z" />
    </svg>
  );
}

export function UsersIcon() {
  return (
    <svg {...base}>
      <circle cx="9" cy="8.5" r="3" />
      <path d="M2.5 19c1.2-3.2 3.8-4.8 6.5-4.8s5.3 1.6 6.5 4.8" />
      <path d="M15.5 6c1.4.3 2.3 1.4 2.3 2.8 0 1.5-1.1 2.7-2.6 2.9" />
      <path d="M17 14.6c2 .5 3.4 1.9 4 4.1" />
    </svg>
  );
}

export function MegaphoneIcon() {
  return (
    <svg {...base}>
      <path d="M3.5 10.5v3a1 1 0 0 0 1 1h1.3l1.4 4.3a1 1 0 0 0 1 .7h.3a1 1 0 0 0 1-1.3L8.3 14.5" />
      <path d="M5.8 10.5 15 6.2c1.1-.5 2.3.3 2.3 1.5v8.6c0 1.2-1.2 2-2.3 1.5l-9.2-4.3a1 1 0 0 1-.6-.9v-1.2a1 1 0 0 1 .6-.9Z" />
      <path d="M20.5 9.5a4 4 0 0 1 0 5" />
    </svg>
  );
}

export function ChevronDownIcon() {
  return (
    <svg {...base} width={16} height={16}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

/** Bölüm ayırıcılarındaki küçük dal motifi — saf dekoratif, aria-hidden. */
export function BranchGlyph() {
  return (
    <svg width={22} height={16} viewBox="0 0 22 16" fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 14c5-7 11-11 18-12" />
      <path d="M8 9c1.5-1.5 2.8-1.6 4-1M11.5 6.3c1.3-1.2 2.5-1.5 3.6-1" />
    </svg>
  );
}

/** Ayırıcıdaki ince kalp motifi — referans görseldeki gibi. */
export function HeartGlyph() {
  return (
    <svg width={18} height={16} viewBox="0 0 24 22" fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 20S2 13.5 2 7.2C2 3.8 4.6 1.8 7.4 1.8c2 0 3.6 1.1 4.6 2.8 1-1.7 2.6-2.8 4.6-2.8 2.8 0 5.4 2 5.4 5.4 0 6.3-10 12.8-10 12.8Z" />
    </svg>
  );
}

/** Kart köşesindeki zeytin dalı motifi. */
export function LeafGlyph({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 110 130" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 124C24 92 34 60 30 24" />
      <path d="M30 100c10-2 17-9 19-18-10 1-17 7-19 18Z" fill="currentColor" stroke="none" opacity={0.18} />
      <path d="M22 78c9-2 15-8 17-17-9 1-15 7-17 17Z" fill="currentColor" stroke="none" opacity={0.18} />
      <path d="M18 56c8-2 13-7 15-15-8 1-13 6-15 15Z" fill="currentColor" stroke="none" opacity={0.18} />
      <path d="M30 100c10-2 17-9 19-18" />
      <path d="M22 78c9-2 15-8 17-17" />
      <path d="M18 56c8-2 13-7 15-15" />
    </svg>
  );
}

export function CheckIcon() {
  return (
    <svg {...base} width={28} height={28}>
      <path d="m5 13 5 5L19 7" />
    </svg>
  );
}

import { useEffect, useState } from 'react';
import './ThemeSwitcher.css';

const themes = [
  { id: 'krem', label: 'Krem', swatch: ['#fffaee', '#5a674e'] },
  { id: 'gece', label: 'Gece Zeytini', swatch: ['#171c15', '#d9a441'] },
  { id: 'kiremit', label: 'Kiremit', swatch: ['#e4cdb6', '#9c3d22'] },
  { id: 'murekkep', label: 'Mürekkep & Gül', swatch: ['#141a2e', '#e7a593'] },
] as const;

type ThemeId = (typeof themes)[number]['id'];

/** Tasarım keşfi için canlı palet değiştirici — yayına çıkarken kaldırılacak. */
export default function ThemeSwitcher() {
  const [theme, setTheme] = useState<ThemeId>('krem');

  useEffect(() => {
    const saved = (() => {
      try {
        return localStorage.getItem('rim-theme') as ThemeId | null;
      } catch {
        return null;
      }
    })();
    if (saved && themes.some((t) => t.id === saved)) setTheme(saved);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'krem') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('rim-theme', theme);
    } catch {}
  }, [theme]);

  return (
    <div className="theme-switcher" role="group" aria-label="Renk paleti denemesi">
      {themes.map((t) => (
        <button
          key={t.id}
          type="button"
          className={`theme-switcher__btn${theme === t.id ? ' is-active' : ''}`}
          onClick={() => setTheme(t.id)}
          aria-pressed={theme === t.id}
          title={t.label}
        >
          <span className="theme-switcher__swatch" style={{ background: `linear-gradient(135deg, ${t.swatch[0]} 50%, ${t.swatch[1]} 50%)` }} />
          <span className="theme-switcher__label">{t.label}</span>
        </button>
      ))}
    </div>
  );
}

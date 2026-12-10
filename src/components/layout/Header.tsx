import { useEffect, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { EASE_OUT_QUINT } from '../../lib/motion';
import './Header.css';

const links = [
  { href: '/hakkimizda', label: 'Hakkımızda' },
  { href: '/rim', label: 'Rim' },
  { href: '/#calismalarimiz', label: 'Çalışmalarımız' },
  { href: '/#program', label: 'Program' },
  { href: '/#arsiv', label: 'Arşiv' },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <motion.header
      className={`site-header${scrolled ? ' site-header--scrolled' : ''}`}
      initial={reduced ? false : { opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: EASE_OUT_QUINT, delay: 0.2 }}
    >
      <div className="site-header__inner container">
        <a href="/" className="site-header__logo" aria-label="RİM Akademi ana sayfa">
          <img className="site-header__logo-img site-header__logo-img--light" src="/images/brand/logo-full-olive.png" alt="RİM — İnsan Düşünce Değer" />
          <img className="site-header__logo-img site-header__logo-img--dark" src="/images/brand/logo-full-white.png" alt="" aria-hidden="true" />
          <span className="site-header__akademi">Akademi</span>
        </a>

        <nav className={`site-header__nav${open ? ' is-open' : ''}`} aria-label="Ana menü">
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
        </nav>

        <a href="/katilim" className="btn site-header__cta">
          <span>Bize katıl</span>
          <span className="btn__arrow">↗</span>
        </a>

        <button
          type="button"
          className={`site-header__burger${open ? ' is-open' : ''}`}
          aria-expanded={open}
          aria-label={open ? 'Menüyü kapat' : 'Menüyü aç'}
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
        </button>
      </div>
      <motion.span className="site-header__progress" style={{ scaleX: progress }} aria-hidden="true" />
    </motion.header>
  );
}

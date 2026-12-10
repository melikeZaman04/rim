import { motion, useReducedMotion } from 'framer-motion';
import { EASE_OUT_QUINT } from '../../lib/motion';
import MaskReveal from '../ui/MaskReveal';
import './Hero.css';

export default function Hero() {
  const reduced = useReducedMotion();
  const fade = {
    initial: reduced ? false : { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
  };

  return (
    <section className="hero" id="top">
      <div className="hero__stage">
        {/* Kıvrım oranlı tanımlanır: ekran boyutundan bağımsız biçimini korur. */}
        <svg className="hero__defs" aria-hidden="true" focusable="false">
          <defs>
            <clipPath id="heroCurve" clipPathUnits="objectBoundingBox">
              <path d="M0.30,0 C0.20,0.18 0.12,0.34 0.12,0.55 C0.12,0.76 0.17,0.90 0.19,1 L1,1 L1,0 Z" />
            </clipPath>
          </defs>
        </svg>

        <motion.figure
          className="hero__photo"
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, ease: EASE_OUT_QUINT, delay: 0.15 }}
        >
          <img
            src="/images/hero-ders-masasi.jpg"
            alt="Uzun bir masanın etrafında toplanmış katılımcılar; önde elde tutulan bir bardak çay"
            width={1800}
            height={2400}
            loading="eager"
            decoding="async"
            fetchPriority="high"
          />
        </motion.figure>

        <div className="container hero__inner">
          <div className="hero__intro">
            <motion.p
              className="hero__meta"
              {...fade}
              transition={{ duration: 0.6, ease: EASE_OUT_QUINT, delay: 0.25 }}
            >
              <span className="eyebrow">Batman · 2017'den bu yana</span>
            </motion.p>

            <MaskReveal
              as="h1"
              className="hero__title display"
              onMount
              delay={0.4}
              stagger={0.1}
              accentLast
              lines={['Bir arada olmak.', 'Birlikte anlam bulmak.']}
            />

            <motion.div
              className="hero__bottom"
              {...fade}
              transition={{ duration: 0.7, ease: EASE_OUT_QUINT, delay: 0.85 }}
            >
              <p className="hero__lede">
                İnanç, kültür ve düşünce etrafında bir araya geliyor; dersler, atölyeler ve
                sohbetlerle birlikte öğreniyoruz.
              </p>
              <a href="#hakkimizda" className="btn hero__btn">
                <span>RİM'i tanıyın</span>
                <span className="btn__arrow">↘</span>
              </a>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

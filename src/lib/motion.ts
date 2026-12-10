import type { Transition, Variants } from 'framer-motion';

export const EASE_OUT_QUINT = [0.22, 1, 0.36, 1] as const;

export const DURATION = {
  micro: 0.22,
  content: 0.5,
  hero: 0.8,
} as const;

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0 },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

export const stagger = (delayChildren = 0, staggerChildren = 0.09): Variants => ({
  hidden: {},
  visible: { transition: { delayChildren, staggerChildren } },
});

export const contentTransition: Transition = {
  duration: DURATION.content,
  ease: EASE_OUT_QUINT,
};

export const heroTransition: Transition = {
  duration: DURATION.hero,
  ease: EASE_OUT_QUINT,
};

export const inViewOnce = { once: true, margin: '-80px' } as const;

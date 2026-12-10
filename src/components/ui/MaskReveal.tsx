import { motion, useReducedMotion } from 'framer-motion';
import { EASE_OUT_QUINT, inViewOnce } from '../../lib/motion';

interface Props {
  lines: string[];
  /** Son satırı italik olive vurguyla göster */
  accentLast?: boolean;
  as?: 'h1' | 'h2' | 'p' | 'div';
  className?: string;
  delay?: number;
  stagger?: number;
  onMount?: boolean;
}

/** Satır satır maske animasyonu — her satır kendi overflow:hidden kutusundan yukarı kayar. */
export default function MaskReveal({ lines, accentLast = false, as = 'div', className, delay = 0, stagger = 0.1, onMount = false }: Props) {
  const reduced = useReducedMotion();
  const Tag = motion[as];
  const trigger = onMount ? { animate: 'visible' } : { whileInView: 'visible', viewport: inViewOnce };

  return (
    <Tag
      className={className}
      initial={reduced ? 'visible' : 'hidden'}
      {...trigger}
      variants={{ hidden: {}, visible: { transition: { staggerChildren: stagger, delayChildren: delay } } }}
    >
      {lines.map((line, i) => {
        const isAccent = accentLast && i === lines.length - 1;
        return (
          <span className="mask" key={i}>
            <motion.span
              className={isAccent ? 'italic-accent' : undefined}
              variants={{ hidden: { y: '110%' }, visible: { y: '0%' } }}
              transition={{ duration: 0.9, ease: EASE_OUT_QUINT }}
            >
              {line}
            </motion.span>
          </span>
        );
      })}
    </Tag>
  );
}

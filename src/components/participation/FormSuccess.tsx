import { motion, useReducedMotion } from 'framer-motion';
import { EASE_OUT_QUINT } from '../../lib/motion';
import { CheckIcon } from './icons';

interface Props {
  referenceNumber?: string;
  mock?: boolean;
}

export default function FormSuccess({ referenceNumber, mock }: Props) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      className="katilim-success"
      initial={reduced ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE_OUT_QUINT }}
    >
      <span className="katilim-success__badge">
        <CheckIcon />
      </span>
      <h2 className="katilim-success__title">Başvurunuz bize ulaştı.</h2>
      <p className="katilim-success__lead">
        Rim Akademi'ye gösterdiğiniz ilgi için teşekkür ederiz. Ekibimiz tercih ettiğiniz iletişim kanalı
        üzerinden sizinle iletişime geçecektir.
      </p>
      {referenceNumber && (
        <p className="katilim-success__ref">
          Başvuru numaranız: <strong>{referenceNumber}</strong>
        </p>
      )}
      {mock && (
        <p className="katilim-success__ref">
          Geliştirme modu: bu başvuru gerçek bir kayıt oluşturmadı.
        </p>
      )}
      <div className="katilim-success__actions">
        <a className="btn btn--ghost" href="/">
          Ana sayfaya dön
        </a>
        <a className="btn" href="/#calismalarimiz">
          <span>Çalışmalarımızı keşfet</span>
          <span className="btn__arrow">↗</span>
        </a>
      </div>
    </motion.div>
  );
}

import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  /** Geriye dönük uyumluluk için kabul edilir, artık kullanılmıyor. */
  delay?: number;
  className?: string;
}

/**
 * İçerik her zaman doğrudan görünür: scroll ile tetiklenen "belirme" animasyonu
 * kaldırıldı — geç yüklenen adacıklarda kısa süreliğine görünüp animasyonla
 * beliren metin, bazı tarayıcı/sürücü kombinasyonlarında kalın bir çizgi/flaş
 * olarak render ediliyordu. Artık statik bir sarmalayıcıdan ibaret.
 */
export default function Reveal({ children, className }: Props) {
  return <div className={className}>{children}</div>;
}

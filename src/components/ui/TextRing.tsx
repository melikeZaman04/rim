import './TextRing.css';

interface Props {
  text?: string;
  size?: number;
  tone?: 'light' | 'dark';
}

/** Dönen dairesel metin halkası — markanın "İnsan · Düşünce · Değer" imzası. */
export default function TextRing({ text = 'İNSAN · DÜŞÜNCE · DEĞER · ', size = 160, tone = 'dark' }: Props) {
  const id = `ring-${size}-${tone}`;
  const repeated = text;
  return (
    <div className={`text-ring text-ring--${tone}`} style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 100 100" className="text-ring__svg">
        <defs>
          <path id={id} d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
        </defs>
        <text className="text-ring__text">
          <textPath href={`#${id}`}>{repeated}</textPath>
        </text>
      </svg>
      <span className="text-ring__center">↓</span>
    </div>
  );
}

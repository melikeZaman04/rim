import { useEffect, useRef, useState } from 'react';

interface Option {
  value: string;
  label: string;
}

interface Props {
  id: string;
  options: Option[];
  value: string[];
  onChange: (next: string[]) => void;
  onBlur?: () => void;
  invalid?: boolean;
}

/**
 * Genel amaçlı çoklu seçim bileşeni — EventMultiSelect ile aynı görsel/etkileşim
 * biçimini kullanır (checkbox panel), ama etkinliklere özgü "Henüz karar
 * vermedim" dışlama mantığı yok. Katılım formundaki her çoklu seçim alanının
 * (etkinlik hariç — o kendi özel kuralını taşıyor) aynı formatta görünmesi için.
 */
export default function MultiSelectField({ id, options, value, onChange, onBlur, invalid }: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDocPointerDown(e: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
        onBlur?.();
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false);
        onBlur?.();
      }
    }
    document.addEventListener('pointerdown', onDocPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onDocPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onBlur]);

  function toggle(optionValue: string) {
    onChange(value.includes(optionValue) ? value.filter((v) => v !== optionValue) : [...value, optionValue]);
  }

  const selectedLabels = options.filter((o) => value.includes(o.value)).map((o) => o.label);
  const summary = selectedLabels.length === 0 ? 'Seçiniz' : selectedLabels.join(', ');

  return (
    <div className="katilim-multiselect" ref={rootRef}>
      <button
        type="button"
        id={id}
        className="katilim-field__select katilim-multiselect__trigger"
        aria-haspopup="true"
        aria-expanded={open}
        aria-invalid={invalid || undefined}
        onClick={() => setOpen((v) => !v)}
      >
        <span className={selectedLabels.length === 0 ? 'katilim-multiselect__placeholder' : undefined}>
          {summary}
        </span>
      </button>

      {open && (
        <div className="katilim-multiselect__panel" role="group">
          {options.map((o) => (
            <label className="katilim-multiselect__option" key={o.value}>
              <input type="checkbox" checked={value.includes(o.value)} onChange={() => toggle(o.value)} />
              <span>{o.label}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

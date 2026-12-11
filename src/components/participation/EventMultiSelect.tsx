import { useEffect, useRef, useState } from 'react';
import { UNDECIDED_EVENT_VALUE, type RegistrationEventOption } from '../../data/registration';

interface Props {
  id: string;
  events: RegistrationEventOption[];
  value: string[];
  onChange: (next: string[]) => void;
  onBlur?: () => void;
  invalid?: boolean;
}

/**
 * Çoklu etkinlik seçimi. Native <select multiple> yerine gerçek
 * <input type="checkbox"> + <label> çiftlerinden oluşan özel bir panel —
 * erişilebilirlik için ekstra ARIA karmaşıklığı gerekmiyor, tarayıcı/ekran
 * okuyucu checkbox+label'ı zaten doğru biçimde anons ediyor.
 * "Henüz karar vermedim" diğer seçeneklerle birlikte seçilemez.
 */
export default function EventMultiSelect({ id, events, value, onChange, onBlur, invalid }: Props) {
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

  function toggle(slug: string) {
    if (slug === UNDECIDED_EVENT_VALUE) {
      onChange(value.includes(UNDECIDED_EVENT_VALUE) ? [] : [UNDECIDED_EVENT_VALUE]);
      return;
    }
    const withoutUndecided = value.filter((s) => s !== UNDECIDED_EVENT_VALUE);
    onChange(
      withoutUndecided.includes(slug)
        ? withoutUndecided.filter((s) => s !== slug)
        : [...withoutUndecided, slug],
    );
  }

  const selectedTitles = events.filter((e) => value.includes(e.slug)).map((e) => e.title);
  const summary = selectedTitles.length === 0 ? 'Seçiniz' : selectedTitles.join(', ');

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
        <span className={selectedTitles.length === 0 ? 'katilim-multiselect__placeholder' : undefined}>
          {summary}
        </span>
      </button>

      {open && (
        <div className="katilim-multiselect__panel" role="group" aria-label="Katılmak istediğiniz etkinlik / atölye">
          {events.map((ev) => (
            <label className="katilim-multiselect__option" key={ev.slug}>
              <input
                type="checkbox"
                checked={value.includes(ev.slug)}
                onChange={() => toggle(ev.slug)}
              />
              <span>{ev.title}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

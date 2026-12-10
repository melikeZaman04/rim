import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { EASE_OUT_QUINT } from '../../lib/motion';
import MaskReveal from '../ui/MaskReveal';
import {
  CONTACT_CHANNELS,
  validateContactChannel,
  validateEmail,
  validateFullName,
  validatePhone,
  validateRegistration,
  type ContactChannel,
  type FieldErrors,
} from '../../lib/registration-schema';
import {
  UNDECIDED_EVENT_OPTION,
  getActiveRegistrationEvents,
  isValidRegistrationEventSlug,
  resolveEventParam,
  type RegistrationEventOption,
} from '../../data/registration';
import { UserIcon, PhoneIcon, MailIcon, CalendarIcon, SendIcon, ChevronDownIcon, BranchGlyph, HeartGlyph } from './icons';
import FormSuccess from './FormSuccess';
import FormError from './FormError';

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: { sitekey: string; callback: (token: string) => void; 'error-callback'?: () => void; 'expired-callback'?: () => void }) => string;
      reset: (widgetId?: string) => void;
    };
  }
}

interface FormState {
  fullName: string;
  phone: string;
  email: string;
  eventSlug: string;
  contactChannel: ContactChannel | '';
  futureAnnouncements: boolean;
  website: string;
}

const INITIAL_STATE: FormState = {
  fullName: '',
  phone: '',
  email: '',
  eventSlug: '',
  contactChannel: '',
  futureAnnouncements: false,
  website: '',
};

function newIdempotencyKey(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `k_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

interface Props {
  /** Turnstile site key — build-time env'den gelir; yoksa widget gösterilmez (yerel geliştirme). */
  turnstileSiteKey?: string;
}

type Status = 'idle' | 'submitting' | 'success' | 'error';

export default function ParticipationForm({ turnstileSiteKey }: Props) {
  const reduced = useReducedMotion();
  const mountedAt = useRef(Date.now());
  const turnstileRef = useRef<HTMLDivElement>(null);
  const turnstileWidgetId = useRef<string | undefined>(undefined);

  const events: RegistrationEventOption[] = useMemo(
    () => [...getActiveRegistrationEvents(), UNDECIDED_EVENT_OPTION],
    [],
  );

  // Sunucuda prerender edilen statik HTML ile istemcideki ilk render'ın
  // AYNI başlangıç durumuyla eşleşmesi gerekir — aksi halde React, kontrollü
  // bir <select>'in hidrasyon sırasında DOM değerini güncellemeyebiliyor.
  // Bu yüzden ?etkinlik= değeri burada değil, mount sonrası bir effect'te
  // (normal bir yeniden render ile) uygulanır.
  const [fields, setFields] = useState<FormState>(INITIAL_STATE);

  useEffect(() => {
    const preselected = resolveEventParam(new URLSearchParams(window.location.search).get('etkinlik'));
    if (preselected) setField('eventSlug', preselected);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [touched, setTouched] = useState<Partial<Record<keyof FormState, boolean>>>({});
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>('idle');
  const [serverError, setServerError] = useState<string | null>(null);
  const [referenceNumber, setReferenceNumber] = useState<string | undefined>(undefined);
  const [mockResult, setMockResult] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string>('');
  const idempotencyKey = useRef(newIdempotencyKey());

  // Turnstile widget'ını yalnızca site key varsa yükle.
  useEffect(() => {
    if (!turnstileSiteKey) return;
    const existing = document.querySelector<HTMLScriptElement>('script[data-turnstile]');

    function render() {
      if (turnstileRef.current && window.turnstile && !turnstileWidgetId.current) {
        turnstileWidgetId.current = window.turnstile.render(turnstileRef.current, {
          sitekey: turnstileSiteKey,
          callback: (token) => setTurnstileToken(token),
          'error-callback': () => setTurnstileToken(''),
          'expired-callback': () => setTurnstileToken(''),
        });
      }
    }

    if (window.turnstile) {
      render();
      return;
    }

    if (existing) {
      existing.addEventListener('load', render);
      return () => existing.removeEventListener('load', render);
    }

    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
    script.async = true;
    script.defer = true;
    script.dataset.turnstile = 'true';
    script.addEventListener('load', render);
    document.head.appendChild(script);
  }, [turnstileSiteKey]);

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setFields((f) => ({ ...f, [key]: value }));
  }

  function markTouched(key: keyof FormState) {
    setTouched((t) => ({ ...t, [key]: true }));
  }

  function fieldClass(key: keyof FieldErrors, hasValue: boolean) {
    if (errors[key]) return 'katilim-field katilim-field--invalid';
    if (touched[key] && hasValue) return 'katilim-field katilim-field--valid';
    return 'katilim-field';
  }

  // Alan bazlı anlık doğrulama (blur sonrası).
  useEffect(() => {
    if (!touched.fullName) return;
    setErrors((e) => ({ ...e, fullName: validateFullName(fields.fullName) }));
  }, [fields.fullName, touched.fullName]);

  useEffect(() => {
    if (!touched.phone) return;
    setErrors((e) => ({ ...e, phone: validatePhone(fields.phone) }));
  }, [fields.phone, touched.phone]);

  useEffect(() => {
    if (!touched.email && !touched.contactChannel) return;
    setErrors((e) => ({ ...e, email: validateEmail(fields.email, fields.contactChannel === 'eposta') }));
  }, [fields.email, fields.contactChannel, touched.email, touched.contactChannel]);

  useEffect(() => {
    if (!touched.contactChannel) return;
    setErrors((e) => ({ ...e, contactChannel: validateContactChannel(fields.contactChannel) }));
  }, [fields.contactChannel, touched.contactChannel]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched({ fullName: true, phone: true, email: true, eventSlug: true, contactChannel: true });

    const result = validateRegistration(
      { ...fields, idempotencyKey: idempotencyKey.current },
      (slug) => isValidRegistrationEventSlug(slug),
    );
    setErrors(result.errors);
    if (!result.ok) return;

    if (turnstileSiteKey && !turnstileToken) {
      setServerError('Lütfen güvenlik doğrulamasının tamamlanmasını bekleyin.');
      return;
    }

    setStatus('submitting');
    setServerError(null);

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...result.normalized,
          website: fields.website,
          idempotencyKey: idempotencyKey.current,
          turnstileToken,
          renderedAt: mountedAt.current,
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.ok) {
        setServerError(data?.error ?? 'Başvurunuz gönderilemedi. Lütfen tekrar deneyin.');
        setStatus('error');
        if (turnstileSiteKey && window.turnstile && turnstileWidgetId.current) {
          window.turnstile.reset(turnstileWidgetId.current);
          setTurnstileToken('');
        }
        return;
      }

      setReferenceNumber(data.referenceNumber);
      setMockResult(Boolean(data.mock));
      setStatus('success');
      idempotencyKey.current = newIdempotencyKey();
    } catch {
      setServerError('Bağlantı kurulamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.');
      setStatus('error');
    }
  }

  if (status === 'success') {
    return <FormSuccess referenceNumber={referenceNumber} mock={mockResult} />;
  }

  const staggerContainer = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.07, delayChildren: 0.15 } },
  };
  const staggerItem = {
    hidden: { opacity: 0, y: 14 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE_OUT_QUINT } },
  };

  return (
    <>
      <motion.p
        className="katilim-card__crown"
        initial={reduced ? false : { opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EASE_OUT_QUINT }}
      >
        Rim Akademi
      </motion.p>

      <div className="katilim-divider" aria-hidden="true">
        <span className="katilim-divider__line" />
        <BranchGlyph />
        <span className="katilim-divider__line" />
      </div>

      <MaskReveal
        as="h1"
        className="katilim-card__title"
        onMount
        delay={0.1}
        lines={['Atölye ve Etkinlik', 'Katılım Formu']}
      />

      <p className="katilim-card__lead">
        Rim Akademi'de gerçekleşecek atölye, etkinlik ve buluşmalardan haberdar olmak ve katılım
        sağlamak için bilgilerinizi bırakabilirsiniz. Sizinle iletişime geçmekten mutluluk duyarız.
      </p>

      <div className="katilim-divider" aria-hidden="true">
        <span className="katilim-divider__line" />
        <HeartGlyph />
        <span className="katilim-divider__line" />
      </div>

      {status === 'error' && serverError && (
        <FormError message={serverError} onRetry={() => setStatus('idle')} />
      )}

      <motion.form
        className="katilim-form"
        onSubmit={handleSubmit}
        noValidate
        initial={reduced ? 'visible' : 'hidden'}
        animate="visible"
        variants={staggerContainer}
      >
        {/* Honeypot — gerçek kullanıcılar görmez/doldurmaz */}
        <div className="katilim-hp" aria-hidden="true">
          <label htmlFor="website">Web siteniz</label>
          <input
            id="website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={fields.website}
            onChange={(e) => setField('website', e.target.value)}
          />
        </div>

        <motion.div variants={staggerItem}>
          <div className={fieldClass('fullName', !!fields.fullName)}>
            <span className="katilim-field__icon">
              <UserIcon />
            </span>
            <span className="katilim-field__control">
              <label className="katilim-field__label" htmlFor="fullName">
                Ad Soyad
              </label>
              <input
                id="fullName"
                className="katilim-field__input"
                type="text"
                required
                autoComplete="name"
                value={fields.fullName}
                onChange={(e) => setField('fullName', e.target.value)}
                onBlur={() => markTouched('fullName')}
              />
            </span>
          </div>
          {errors.fullName && <p className="katilim-field__error">{errors.fullName}</p>}
        </motion.div>

        <motion.div variants={staggerItem}>
          <div className={fieldClass('phone', !!fields.phone)}>
            <span className="katilim-field__icon">
              <PhoneIcon />
            </span>
            <span className="katilim-field__control">
              <label className="katilim-field__label" htmlFor="phone">
                Telefon / WhatsApp
              </label>
              <input
                id="phone"
                className="katilim-field__input"
                type="tel"
                required
                autoComplete="tel"
                placeholder="05XX XXX XX XX"
                value={fields.phone}
                onChange={(e) => setField('phone', e.target.value)}
                onBlur={() => markTouched('phone')}
              />
            </span>
          </div>
          {errors.phone && <p className="katilim-field__error">{errors.phone}</p>}
        </motion.div>

        <motion.div variants={staggerItem}>
          <div className={fieldClass('email', !!fields.email)}>
            <span className="katilim-field__icon">
              <MailIcon />
            </span>
            <span className="katilim-field__control">
              <label className="katilim-field__label" htmlFor="email">
                E-posta Adresi {fields.contactChannel === 'eposta' ? '' : '(isteğe bağlı)'}
              </label>
              <input
                id="email"
                className="katilim-field__input"
                type="email"
                autoComplete="email"
                value={fields.email}
                onChange={(e) => setField('email', e.target.value)}
                onBlur={() => markTouched('email')}
              />
            </span>
          </div>
          {errors.email && <p className="katilim-field__error">{errors.email}</p>}
        </motion.div>

        <motion.div variants={staggerItem}>
          <div className={fieldClass('eventSlug', !!fields.eventSlug)}>
            <span className="katilim-field__icon">
              <CalendarIcon />
            </span>
            <span className="katilim-field__control">
              <label className="katilim-field__label" htmlFor="eventSlug">
                Katılmak İstediğiniz Etkinlik / Atölye
              </label>
              <select
                id="eventSlug"
                className="katilim-field__select"
                required
                value={fields.eventSlug}
                onChange={(e) => setField('eventSlug', e.target.value)}
                onBlur={() => markTouched('eventSlug')}
              >
                <option value="" disabled>
                  Seçiniz
                </option>
                {events.map((ev) => (
                  <option key={ev.slug} value={ev.slug}>
                    {ev.title}
                  </option>
                ))}
              </select>
            </span>
            <span className="katilim-field__chevron">
              <ChevronDownIcon />
            </span>
          </div>
          {errors.eventSlug && <p className="katilim-field__error">{errors.eventSlug}</p>}
        </motion.div>

        <motion.div variants={staggerItem}>
          <div className={fieldClass('contactChannel', !!fields.contactChannel)}>
            <span className="katilim-field__icon">
              <SendIcon />
            </span>
            <span className="katilim-field__control">
              <label className="katilim-field__label" htmlFor="contactChannel">
                Size Ulaşmamızı Tercih Ettiğiniz İletişim Kanalı
              </label>
              <select
                id="contactChannel"
                className="katilim-field__select"
                required
                value={fields.contactChannel}
                onChange={(e) => setField('contactChannel', e.target.value as ContactChannel)}
                onBlur={() => markTouched('contactChannel')}
              >
                <option value="" disabled>
                  Seçiniz
                </option>
                {CONTACT_CHANNELS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </span>
            <span className="katilim-field__chevron">
              <ChevronDownIcon />
            </span>
          </div>
          {errors.contactChannel && <p className="katilim-field__error">{errors.contactChannel}</p>}
        </motion.div>

        <motion.div className="katilim-consent" variants={staggerItem}>
          <p className="katilim-kvkk-note">
            Bilgileriniz, başvurunuzu değerlendirmek amacıyla işlenir. Kişisel verilerin işlenmesine
            ilişkin aydınlatma metni için{' '}
            <a href="/kvkk" target="_blank" rel="noreferrer">
              KVKK aydınlatma metnine
            </a>{' '}
            bakabilirsiniz.
          </p>
          <label className="katilim-checkbox">
            <input
              type="checkbox"
              checked={fields.futureAnnouncements}
              onChange={(e) => setField('futureAnnouncements', e.target.checked)}
            />
            <span>Gelecekteki etkinliklerden de haberdar olmak istiyorum.</span>
          </label>
        </motion.div>

        {turnstileSiteKey && (
          <motion.div variants={staggerItem}>
            <div ref={turnstileRef} />
          </motion.div>
        )}

        <motion.button
          type="submit"
          className="btn katilim-submit"
          disabled={status === 'submitting'}
          variants={staggerItem}
        >
          {status === 'submitting' ? (
            <>
              <span className="katilim-spinner" aria-hidden="true" />
              <span>Gönderiliyor…</span>
            </>
          ) : (
            <>
              <span>Gönder</span>
              <span className="btn__arrow">↗</span>
            </>
          )}
        </motion.button>
      </motion.form>

      <motion.div
        className="katilim-signature"
        initial={reduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, ease: EASE_OUT_QUINT, delay: 0.55 }}
      >
        <div className="katilim-signature__hairline">
          <span />
          <span />
        </div>
        <p className="katilim-signature__title">Rim Akademi</p>
        <p className="katilim-signature__sub">Birlikte daha anlamlı bir yolculuk…</p>
      </motion.div>
    </>
  );
}

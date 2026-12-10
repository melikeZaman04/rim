interface Props {
  message: string;
  onRetry?: () => void;
}

/** Gönderim sırasında oluşan genel (alan bazlı olmayan) hatalar için banner. */
export default function FormError({ message, onRetry }: Props) {
  return (
    <div className="katilim-banner katilim-banner--error" role="alert">
      <div>
        <p>{message}</p>
        {onRetry && (
          <button type="button" className="katilim-banner__retry" onClick={onRetry}>
            Tekrar dene
          </button>
        )}
      </div>
    </div>
  );
}

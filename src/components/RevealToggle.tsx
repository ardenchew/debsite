interface RevealToggleProps {
  className: string;
  shown: boolean;
  onToggle: () => void;
  disabled: boolean;
}

/**
 * The eye that shows or hides the password, as on wed: it appears once something is typed, and a
 * click leaves focus (and the caret) in the field rather than moving it to the eye.
 */
export function RevealToggle({ className, shown, onToggle, disabled }: RevealToggleProps) {
  return (
    <button
      type="button"
      className={className}
      aria-label={shown ? 'Hide password' : 'Show password'}
      aria-pressed={shown}
      onPointerDown={(e) => e.preventDefault()}
      onClick={onToggle}
      disabled={disabled}
    >
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z" />
        <circle cx="12" cy="12" r="2.75" />
        {shown && <path d="M4 20 20 4" />}
      </svg>
    </button>
  );
}

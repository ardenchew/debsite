import { useCountdown } from '../hooks/useCountdown';

const UNITS = [
  { key: 'days', label: 'Days', one: 'day' },
  { key: 'hours', label: 'Hours', one: 'hour' },
  { key: 'minutes', label: 'Minutes', one: 'minute' },
  { key: 'seconds', label: 'Seconds', one: 'second' },
] as const;

/**
 * A live countdown to `target` (days, hours, minutes, seconds), and a closing line once it has
 * passed. The ticking digits are hidden from screen readers, which get a quieter summary instead.
 */
export function Countdown({ target, label }: { target: Date; label: string }) {
  const parts = useCountdown(target);

  if (parts.done) {
    return (
      <div className="countdown">
        <p className="countdown__label">Game, set, match</p>
        <p className="countdown__done">Thank you for celebrating with us.</p>
      </div>
    );
  }

  const summary = `${parts.days} ${parts.days === 1 ? 'day' : 'days'} to go`;
  return (
    <div className="countdown">
      <p className="countdown__label">{label}</p>
      <p className="sr-only">{summary}</p>
      <ol className="countdown__units" aria-hidden="true">
        {UNITS.map((unit) => {
          const value = parts[unit.key];
          const text = unit.key === 'days' ? String(value) : String(value).padStart(2, '0');
          return (
            <li key={unit.key} className="countdown__unit">
              {/* Keyed by its value, so each new number plays the (motion-safe) tick-in. */}
              <span key={text} className="countdown__value">
                {text}
              </span>
              <span className="countdown__unit-label">{unit.label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

import { useEffect, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import { ApiError } from '../api/client';
import { fetchCustomPalette, saveCustomPalette } from '../api/themes';
import { useUser } from '../hooks/useUser';
import {
  CENTER_COURT,
  COLOR_LABELS,
  contrastRatio,
  COURT_TINT_RANGE,
  DEFAULT_CUSTOM_PALETTE,
  HARBOR_REGATTA,
  PALETTE_COLORS,
  STRAWBERRY_MATCHA,
  stripeColor,
  validatePalette,
  type Palette,
  type PaletteColor,
} from '../themes/shared';

/**
 * The Admin page's Themes tab: Harbor Regatta, Strawberry Matcha and a custom palette side by side,
 * each drawn as a small sample of the site, for Debbie to compare. Looking only: nothing here
 * changes the site's colors. The custom palette is edited and saved here so it can be shared.
 */
export function AdminThemes() {
  const { user, password } = useUser();
  const [saved, setSaved] = useState<Palette | null>(null);
  const [draft, setDraft] = useState<Palette | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const slug = user?.slug;
  useEffect(() => {
    if (!slug || !password) return;
    let cancelled = false;
    fetchCustomPalette({ slug, password }).then(
      (palette) => {
        if (cancelled) return;
        setSaved(palette);
        setDraft(palette);
      },
      (err: unknown) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : 'Couldn’t load the custom palette.');
      },
    );
    return () => {
      cancelled = true;
    };
  }, [slug, password]);

  const change = (next: Palette) => {
    setDraft(next);
    setMessage(null);
  };

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!slug || !password || !draft) return;
    const checked = validatePalette(draft);
    if ('error' in checked) {
      setError(checked.error);
      return;
    }
    setError(null);
    setSaving(true);
    try {
      const palette = await saveCustomPalette({ slug, password }, checked.value);
      setSaved(palette);
      setDraft(palette);
      setMessage('Saved. Other admins see it here too. The site itself doesn’t change.');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t save the custom palette.');
    } finally {
      setSaving(false);
    }
  }

  const dirty = Boolean(draft && saved && JSON.stringify(draft) !== JSON.stringify(saved));

  return (
    <section className="admin admin-themes" aria-labelledby="admin-themes">
      <h2 id="admin-themes">Themes</h2>
      <p className="admin-form__note">
        Color palettes to compare, each shown as a small sample of the site. This is for looking only: nothing on this
        tab changes the site, which uses Harbor Regatta.
      </p>

      <div className="admin-themes__grid">
        <ThemeCard
          name="Harbor Regatta"
          badge="On the site now"
          description="Harbor navy on sailcloth, hydrangea blue and a brass cleat."
          palette={HARBOR_REGATTA}
        />
        <ThemeCard
          name="Strawberry Matcha"
          description="Warm fog and blossom pinks with forest green and cream, and a forest band under the photo."
          palette={STRAWBERRY_MATCHA}
        />
        <ThemeCard
          name="Custom"
          description="Your own mix, starting from Center Court. Change any color below and save it to keep it."
          palette={draft ?? DEFAULT_CUSTOM_PALETTE}
        >
          {error && (
            <p className="admin-form__error" role="alert">
              {error}
            </p>
          )}
          {draft && (
            <form className="admin-themes__editor" onSubmit={save}>
              <div className="admin-themes__starts">
                <span>Start from</span>
                <button type="button" className="admin-link" onClick={() => change({ ...CENTER_COURT })}>
                  Center Court
                </button>
                <button type="button" className="admin-link" onClick={() => change({ ...HARBOR_REGATTA })}>
                  Harbor Regatta
                </button>
                <button type="button" className="admin-link" onClick={() => change({ ...STRAWBERRY_MATCHA })}>
                  Strawberry Matcha
                </button>
              </div>
              {PALETTE_COLORS.map((key) => (
                <ColorField key={key} name={key} value={draft[key]} onChange={(v) => change({ ...draft, [key]: v })} />
              ))}
              <label className="admin-themes__field admin-themes__field--range">
                <span className="admin-themes__field-name">Stripe strength</span>
                <input
                  type="range"
                  min={COURT_TINT_RANGE.min}
                  max={COURT_TINT_RANGE.max}
                  value={draft.courtTint}
                  onChange={(e) => change({ ...draft, courtTint: Number(e.target.value) })}
                />
                <span className="admin-themes__hex">{draft.courtTint}%</span>
              </label>
              <button type="submit" disabled={saving || !dirty}>
                {saving ? 'Saving…' : 'Save custom palette'}
              </button>
              {message && (
                <p className="admin-form__note" role="status">
                  {message}
                </p>
              )}
            </form>
          )}
        </ThemeCard>
      </div>
    </section>
  );
}

/** One color of the custom palette: a picker and its hex value, typed or picked. */
function ColorField({ name, value, onChange }: { name: PaletteColor; value: string; onChange: (v: string) => void }) {
  const [text, setText] = useState(value);
  const [shown, setShown] = useState(value);
  // Follow outside changes (a "Start from" button) without fighting the user's typing.
  if (value !== shown) {
    setShown(value);
    setText(value);
  }
  return (
    <label className="admin-themes__field">
      <span className="admin-themes__field-name">{COLOR_LABELS[name].name}</span>
      <input
        type="color"
        value={value.toLowerCase()}
        onChange={(e) => onChange(e.target.value.toUpperCase())}
        aria-label={`${COLOR_LABELS[name].name} color`}
      />
      <input
        className="admin-themes__hex"
        value={text}
        maxLength={7}
        spellCheck={false}
        aria-label={`${COLOR_LABELS[name].name} hex value`}
        onChange={(e) => {
          setText(e.target.value);
          const hex = e.target.value.trim();
          if (/^#[0-9a-f]{6}$/i.test(hex)) onChange(hex.toUpperCase());
        }}
      />
    </label>
  );
}

/** The site's tokens for a palette, set on the sample so its headings, links and buttons follow. */
function sampleTokens(p: Palette): CSSProperties {
  return {
    '--color-bg': p.bg,
    '--color-surface': p.surface,
    '--color-text': p.text,
    '--color-muted': p.muted,
    '--color-primary': p.primary,
    '--color-secondary': p.secondary,
    '--color-accent': p.accent,
    '--color-border': p.border,
    '--color-on-primary': p.surface,
    '--color-ink': p.ink,
    '--sample-stripe': stripeColor(p),
  } as CSSProperties;
}

function ThemeCard({
  name,
  badge,
  description,
  palette,
  children,
}: {
  name: string;
  badge?: string;
  description: string;
  palette: Palette;
  children?: ReactNode;
}) {
  const stripe = stripeColor(palette);
  const checks: [string, string, string][] = [
    ['Text on background', palette.text, palette.bg],
    ['Muted on background', palette.muted, palette.bg],
    ['Primary on background', palette.primary, palette.bg],
    ['Secondary on background', palette.secondary, palette.bg],
    ['Accent on background', palette.accent, palette.bg],
    ['Muted on a stripe', palette.muted, stripe],
    ['Accent on a stripe', palette.accent, stripe],
    ['Button text on primary', palette.surface, palette.primary],
    ['Text on the dark band', palette.surface, palette.ink],
  ];
  return (
    <article className="theme-card-admin">
      <header className="theme-card-admin__head">
        <h3>
          {name}
          {badge && <span className="theme-card-admin__badge">{badge}</span>}
        </h3>
        <p>{description}</p>
      </header>

      <div className="theme-sample" style={sampleTokens(palette)} aria-hidden="true">
        <div className="theme-sample__nav">
          <span className="theme-sample__brand">The Fishers</span>
          <span className="theme-sample__links">
            <span className="theme-sample__active">Home</span> · Schedule · RSVP · Gifts
          </span>
        </div>
        <div className="theme-sample__hero">
          <div className="theme-sample__names">Debbie &amp; Devin</div>
          <div className="theme-sample__eyebrow">Newport, Rhode Island</div>
          <div className="theme-sample__count">
            <span>301</span>
            <span>18</span>
            <span>28</span>
          </div>
        </div>
        <div className="theme-sample__band">
          <p>We are so glad you are here. Next October, beneath the shingled arches of the old Newport Casino…</p>
          <span className="theme-sample__sign">With love, Debbie &amp; Devin</span>
        </div>
        <div className="theme-sample__schedule">
          <div className="theme-sample__heading">Schedule</div>
          <div className="theme-sample__event">
            <span className="theme-sample__time">5:00 PM</span>
            <span className="theme-sample__event-name">Ceremony on Center Court</span>
            <span className="theme-sample__meta">
              Attire <a href="#/admin">Garden formal</a>
            </span>
          </div>
        </div>
        <div className="theme-sample__buttons">
          <button type="button" tabIndex={-1}>
            RSVP
          </button>
          <button type="button" tabIndex={-1} className="theme-sample__secondary">
            Registry
          </button>
        </div>
      </div>

      <ul className="theme-card-admin__swatches">
        {PALETTE_COLORS.map((key) => (
          <li key={key} title={COLOR_LABELS[key].use}>
            <span className="theme-card-admin__chip" style={{ background: palette[key] }} />
            <span>{COLOR_LABELS[key].name}</span>
            <code>{palette[key]}</code>
          </li>
        ))}
      </ul>

      {children}

      <details className="theme-card-admin__checks">
        <summary>Readability (contrast)</summary>
        <ul>
          {checks.map(([label, fg, bg]) => {
            const ratio = contrastRatio(fg, bg);
            const ok = ratio >= 4.5;
            return (
              <li key={label} className={ok ? undefined : 'theme-card-admin__fail'}>
                {label}: {ratio.toFixed(2)} {ok ? '✓' : '(hard to read: aim for 4.5)'}
              </li>
            );
          })}
        </ul>
      </details>
    </article>
  );
}

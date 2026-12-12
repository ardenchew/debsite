import { useEffect, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import { ApiError } from '../api/client';
import { fetchCustomPalette, saveCustomPalette } from '../api/themes';
import { useUser } from '../hooks/useUser';
import { loadFonts } from '../themes/loadFonts';
import {
  CENTER_COURT,
  CHAMBORD,
  CHAMBORD_FONTS,
  COLOR_LABELS,
  contrastRatio,
  COURT_TINT_RANGE,
  DEFAULT_CUSTOM_PALETTE,
  fontStacks,
  HARBOR_FONTS,
  HARBOR_REGATTA,
  PALETTE_COLORS,
  stripeColor,
  THEME_FONTS,
  validatePalette,
  type Palette,
  type ThemeFonts,
} from '../themes/shared';

const STARTS: { name: string; palette: Palette }[] = [
  { name: 'Center Court', palette: CENTER_COURT },
  { name: 'Harbor Regatta', palette: HARBOR_REGATTA },
  { name: 'Chambord', palette: CHAMBORD },
];

/**
 * The Admin page's Themes tab: Chambord (the site's theme), Harbor Regatta and a custom palette side
 * by side, each drawn as a small sample of the site in its colors and fonts, for Debbie to compare.
 * Looking only: nothing here changes the site. In the custom card each color square opens a color picker; Save
 * keeps the selection for every admin.
 */
export function AdminThemes() {
  const { user, password } = useUser();
  const [saved, setSaved] = useState<Palette | null>(null);
  const [draft, setDraft] = useState<Palette | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Harbor Regatta's fonts, for its sample (the site loads only its own, Chambord's).
  useEffect(() => {
    const href = THEME_FONTS.harbor;
    if (href) loadFonts(href);
  }, []);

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
      setMessage('Saved as the custom selection. Other admins see it here too; the site itself doesn’t change.');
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
        Color palettes and fonts to compare, each shown as a small sample of the site. This is for looking only: nothing
        on this tab changes the site, which uses Chambord.
      </p>

      <div className="admin-themes__grid">
        <ThemeCard
          name="Chambord"
          badge="On the site now"
          description="Debbie’s brief: hunter green and white stripes, chartreuse, Chambord red and pink, with airier, girlier type."
          palette={CHAMBORD}
          fonts={CHAMBORD_FONTS}
        />
        <ThemeCard
          name="Harbor Regatta"
          description="Harbor navy on sailcloth, hydrangea blue and a brass cleat. The site’s previous theme."
          palette={HARBOR_REGATTA}
          fonts={HARBOR_FONTS}
        />
        <ThemeCard
          name="Custom"
          description="Your own mix. Click a color square to pick a new color, then save the selection."
          palette={draft ?? DEFAULT_CUSTOM_PALETTE}
          fonts={CHAMBORD_FONTS}
          onColor={draft ? (key, hex) => change({ ...draft, [key]: hex }) : undefined}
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
                {STARTS.map(({ name, palette }) => (
                  <button key={name} type="button" className="admin-link" onClick={() => change({ ...palette })}>
                    {name}
                  </button>
                ))}
              </div>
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
              <div className="admin-themes__actions">
                <button type="submit" disabled={saving || !dirty}>
                  {saving ? 'Saving…' : 'Save selection'}
                </button>
                {dirty && saved && (
                  <button type="button" className="admin-link" onClick={() => change(saved)}>
                    Undo changes
                  </button>
                )}
              </div>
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

/** The site's tokens for a palette and fonts, set on the sample so everything inside follows. */
function sampleTokens(p: Palette, fonts: ThemeFonts): CSSProperties {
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
    '--color-accent-on-dark': p.bandAccent,
    '--sample-stripe': stripeColor(p),
    ...fontStacks(fonts),
  } as CSSProperties;
}

function ThemeCard({
  name,
  badge,
  description,
  palette,
  fonts,
  onColor,
  children,
}: {
  name: string;
  badge?: string;
  description: string;
  palette: Palette;
  fonts: ThemeFonts;
  /** Makes the color squares pickers (the custom card only). */
  onColor?: (key: keyof Palette, hex: string) => void;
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
    ['Band accent on the dark band', palette.bandAccent, palette.ink],
  ];
  const tokens = sampleTokens(palette, fonts);
  return (
    <article className="theme-card-admin">
      <header className="theme-card-admin__head">
        <h3>
          {name}
          {badge && <span className="theme-card-admin__badge">{badge}</span>}
        </h3>
        <p>{description}</p>
      </header>

      <div className="theme-sample" style={tokens} aria-hidden="true">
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
            {onColor ? (
              <input
                type="color"
                className="theme-card-admin__chip theme-card-admin__chip--pick"
                value={palette[key].toLowerCase()}
                onChange={(e) => onColor(key, e.target.value.toUpperCase())}
                aria-label={`Pick the ${COLOR_LABELS[key].name.toLowerCase()} color (${palette[key]})`}
              />
            ) : (
              <span className="theme-card-admin__chip" style={{ background: palette[key] }} />
            )}
            <span>{COLOR_LABELS[key].name}</span>
            <code>{palette[key]}</code>
          </li>
        ))}
      </ul>

      <dl className="theme-card-admin__fonts" style={tokens}>
        <div>
          <dt>Headings</dt>
          <dd style={{ fontFamily: 'var(--font-display)' }}>{fonts.display}</dd>
        </div>
        <div>
          <dt>Body</dt>
          <dd style={{ fontFamily: 'var(--font-body)' }}>{fonts.body}</dd>
        </div>
        <div>
          <dt>Small capitals</dt>
          <dd style={{ fontFamily: 'var(--font-accent)' }}>{fonts.accent}</dd>
        </div>
        <div>
          <dt>Script</dt>
          <dd className="theme-card-admin__script" style={{ fontFamily: 'var(--font-script)' }}>
            {fonts.script}
          </dd>
        </div>
      </dl>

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

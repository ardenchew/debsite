import { useEffect, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import { ApiError } from '../api/client';
import { fetchCustomPalette, saveCustomPalette } from '../api/themes';
import { useUser } from '../hooks/useUser';
import { loadFonts } from '../themes/loadFonts';
import { FontPicker } from './FontPicker';
import {
  CENTER_COURT,
  CHAMBORD,
  COLOR_LABELS,
  contrastRatio,
  COURT_TINT_RANGE,
  DEFAULT_CUSTOM_PALETTE,
  encodePalette,
  FONT_ROLES,
  fontsHref,
  fontStacks,
  HARBOR_REGATTA,
  PALETTE_COLORS,
  stripeColor,
  validatePalette,
  type FontRole,
  type Palette,
  type ThemeFonts,
} from '../themes/shared';

const STARTS: { name: string; palette: Palette }[] = [
  { name: 'Center Court', palette: CENTER_COURT },
  { name: 'Harbor Regatta', palette: HARBOR_REGATTA },
  { name: 'Chambord', palette: CHAMBORD },
];

/**
 * The Admin page's Themes tab: Harbor Regatta (the site's theme), Chambord and a custom palette side
 * by side, each drawn as a small sample of the site in its colors and fonts, for Debbie to compare.
 * Looking only: nothing here changes the site for anyone else. Each card except the site's own
 * theme links to the whole site in that palette (?theme=…, src/theme.ts), in a new tab, only for
 * this browser; Custom's link carries the current, even unsaved, colors and fonts in the URL. In
 * the custom card each color square opens a color picker and each font has a dropdown that previews
 * its options; Save keeps the selection for every admin.
 */
export function AdminThemes() {
  const { user, password } = useUser();
  const [saved, setSaved] = useState<Palette | null>(null);
  const [draft, setDraft] = useState<Palette | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  // A font being looked at in a dropdown, shown on the custom sample until the list closes.
  const [fontPreview, setFontPreview] = useState<{ role: FontRole; name: string } | null>(null);

  // Faces the samples need that the site doesn't load itself (it loads Harbor Regatta's).
  const custom = draft ?? DEFAULT_CUSTOM_PALETTE;
  const neededFonts = [...Object.values(CHAMBORD.fonts), ...Object.values(custom.fonts)].join('|');
  useEffect(() => {
    loadFonts(fontsHref(neededFonts.split('|')));
  }, [neededFonts]);
  const customFonts: ThemeFonts = fontPreview ? { ...custom.fonts, [fontPreview.role]: fontPreview.name } : custom.fonts;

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
      setMessage('Saved as the custom selection. Other admins see it here too; guests still see Harbor Regatta.');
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
        Color palettes and fonts to compare, each shown as a small sample of the site. Nothing on this tab changes the
        site, which uses Harbor Regatta. “See it on the site” opens the whole site in that theme, only in your browser,
        until you click “Back to Harbor Regatta”.
      </p>

      <div className="admin-themes__grid">
        <ThemeCard
          name="Harbor Regatta"
          badge="On the site now"
          description="Harbor navy on sailcloth, hydrangea blue and a brass cleat."
          palette={HARBOR_REGATTA}
          fonts={HARBOR_REGATTA.fonts}
        />
        <ThemeCard
          name="Chambord"
          description="Debbie’s brief: hunter green stripes, chartreuse, Chambord red and pink, on Harbor’s sailcloth, with airier, girlier type."
          palette={CHAMBORD}
          fonts={CHAMBORD.fonts}
          previewHref={previewHref('theme=chambord')}
        />
        <ThemeCard
          name="Custom"
          description="Your own mix. Click a color square to pick a new color, choose fonts below, then save the selection."
          palette={custom}
          fonts={customFonts}
          previewHref={draft ? previewHref(`theme=custom&palette=${encodeURIComponent(encodePalette(draft))}`) : undefined}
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
                  <button
                    key={name}
                    type="button"
                    className="admin-link"
                    onClick={() => change({ ...palette, fonts: { ...palette.fonts } })}
                  >
                    {name}
                  </button>
                ))}
              </div>
              <div className="admin-themes__fonts">
                {FONT_ROLES.map((role) => (
                  <FontPicker
                    key={role}
                    role={role}
                    value={draft.fonts[role]}
                    onChange={(name) => change({ ...draft, fonts: { ...draft.fonts, [role]: name } })}
                    onPreview={(name) => setFontPreview(name ? { role, name } : null)}
                  />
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

/** The home page with a theme preview query (see src/theme.ts). */
function previewHref(query: string) {
  return `${window.location.pathname}?${query}#/home`;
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
  previewHref,
  onColor,
  children,
}: {
  name: string;
  badge?: string;
  description: string;
  palette: Palette;
  fonts: ThemeFonts;
  /** Opens the whole site in this theme (not for the site's own theme). */
  previewHref?: string;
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
        {previewHref && (
          <a className="theme-card-admin__preview" href={previewHref} target="_blank" rel="noopener">
            See it on the site ↗
          </a>
        )}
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

      {/* Swatches, fonts, the editor and checks: one block, so the cards line up row by row. */}
      <div className="theme-card-admin__body">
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
      </div>
    </article>
  );
}

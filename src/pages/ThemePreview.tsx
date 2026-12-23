import { useEffect, type CSSProperties } from 'react';

/**
 * Temporary page at #/theme: the candidate themes side by side, so the couple can pick one.
 * Not in the menu. Delete it (and its route and `.theme-*` styles) once a theme is chosen.
 */

type Palette = {
  bg: string;
  surface: string;
  text: string;
  muted: string;
  primary: string;
  secondary: string;
  accent: string;
  border: string;
};

type Direction = {
  name: string;
  tagline: string;
  palette: Palette;
  display: string;
  body: string;
  /** Accent face: a script or small caps, for an occasional flourish line. */
  script: string;
  /** Google Fonts css2 `family=` values for this direction. */
  families: string[];
  recommended?: boolean;
};

const DIRECTIONS: Direction[] = [
  {
    name: 'Center Court',
    tagline: 'Clubhouse green and ivory, a touch of tennis purple, brass for early fall.',
    palette: {
      bg: '#F7F3E8',
      surface: '#FFFDF7',
      text: '#1E2B22',
      muted: '#56604F',
      primary: '#1F4D36',
      secondary: '#4B2A5C',
      accent: '#8A6324',
      border: '#DCD3BE',
    },
    display: 'Cormorant Garamond',
    body: 'Lato',
    script: 'Pinyon Script',
    families: ['Cormorant+Garamond:ital,wght@0,500;0,600;1,500', 'Lato:ital,wght@0,400;0,700;1,400', 'Pinyon+Script'],
  },
  {
    name: 'Harbor Regatta',
    tagline: 'Harbor navy on sailcloth, hydrangea blue, a brass cleat.',
    palette: {
      bg: '#F4F1EA',
      surface: '#FFFFFF',
      text: '#15223B',
      muted: '#4E5A6E',
      primary: '#1B2F4E',
      secondary: '#46698E',
      accent: '#84622A',
      border: '#D6D0C2',
    },
    display: 'Playfair Display',
    body: 'Source Sans 3',
    script: 'Cormorant SC',
    families: ['Playfair+Display:ital,wght@0,500;0,600;1,500', 'Source+Sans+3:ital,wght@0,400;0,600;1,400', 'Cormorant+SC:wght@500'],
  },
  {
    name: 'Shingle & Rust',
    tagline: 'Weathered shingle, clubhouse green, rust and wheat as the leaves turn.',
    palette: {
      bg: '#F3ECDF',
      surface: '#FBF7EF',
      text: '#2A231C',
      muted: '#675B4E',
      primary: '#2E4A3A',
      secondary: '#9A4426',
      accent: '#82652A',
      border: '#D8CBB4',
    },
    display: 'Fraunces',
    body: 'Crimson Pro',
    script: 'Italianno',
    families: ['Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,600;1,9..144,500', 'Crimson+Pro:ital,wght@0,400;0,600;1,400', 'Italianno'],
  },
  {
    name: 'Strawberry Matcha',
    tagline:
      'Cream with blossom pinks and forest green, and a forest band under the photo. Palette only: it uses Harbor’s fonts. Try it on the real site with ?theme=matcha.',
    palette: {
      bg: '#FEF8EF',
      surface: '#FFFFFF',
      text: '#232C21',
      muted: '#464C3F',
      primary: '#3D4B3A',
      secondary: '#6B3937',
      accent: '#6E3A3F',
      border: '#D3A19F',
    },
    display: 'Playfair Display',
    body: 'Source Sans 3',
    script: 'Pinyon Script',
    families: ['Pinyon+Script'],
  },
  {
    name: 'Chambord',
    tagline:
      'The site’s theme: hunter green on sailcloth with a dusty rose (deepened to #874651 for text; #BB8587 on ornaments) and an olive border, in Harbor’s fonts with an EB Garamond body.',
    palette: {
      bg: '#F4F1EA',
      surface: '#FFFFFF',
      text: '#1E3324',
      muted: '#4F5B53',
      primary: '#355E3B',
      secondary: '#874651',
      accent: '#874651',
      border: '#A4A27F',
    },
    display: 'Playfair Display',
    body: 'EB Garamond',
    script: 'Pinyon Script',
    families: ['Playfair+Display:ital,wght@0,500;0,600;1,500', 'EB+Garamond:ital,wght@0,400;0,600;1,400', 'Cormorant+SC:wght@500', 'Pinyon+Script'],
    recommended: true,
  },
];

const FONTS_LINK_ID = 'theme-preview-fonts';

/** Load every direction's fonts while this page is open; the site itself loads only its own. */
function useDirectionFonts() {
  useEffect(() => {
    if (document.getElementById(FONTS_LINK_ID)) return;
    const link = document.createElement('link');
    link.id = FONTS_LINK_ID;
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?${DIRECTIONS.flatMap((d) => d.families)
      .map((f) => `family=${f}`)
      .join('&')}&display=swap`;
    document.head.appendChild(link);
  }, []);
}

/** WCAG 2 contrast ratio of two #RRGGBB colors. */
function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const v = parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function tokens(d: Direction): CSSProperties {
  const p = d.palette;
  return {
    '--color-bg': p.bg,
    '--color-surface': p.surface,
    '--color-text': p.text,
    '--color-muted': p.muted,
    '--color-primary': p.primary,
    '--color-secondary': p.secondary,
    '--color-accent': p.accent,
    '--color-border': p.border,
    '--font-display': `'${d.display}', Georgia, serif`,
    '--font-body': `'${d.body}', system-ui, sans-serif`,
    '--font-accent': `'${d.script}', cursive`,
  } as CSSProperties;
}

function DirectionColumn({ direction }: { direction: Direction }) {
  const p = direction.palette;
  const checks: [string, string, string][] = [
    ['Text on background', p.text, p.bg],
    ['Muted on background', p.muted, p.bg],
    ['Primary on background', p.primary, p.bg],
    ['Secondary on surface', p.secondary, p.surface],
    ['Accent on background', p.accent, p.bg],
    ['Surface on primary (button)', p.surface, p.primary],
  ];
  return (
    <section className="theme-col" style={tokens(direction)}>
      <header className="theme-col__label">
        <strong>{direction.name}</strong>
        {direction.recommended && <span className="theme-col__pick">Applied</span>}
        <p>{direction.tagline}</p>
      </header>

      <nav className="theme-nav" aria-label={`${direction.name} sample menu`}>
        <a href="#/theme" className="active">
          Home
        </a>
        <a href="#/theme">Schedule</a>
        <a href="#/theme">RSVP</a>
        <a href="#/theme">Gifts</a>
      </nav>

      <div className="theme-hero">
        <p className="theme-script">Together with their families</p>
        <h1>Debbie&apos;s Wedding</h1>
        <p className="theme-eyebrow">The International Tennis Hall of Fame · Newport, Rhode Island</p>
        <p>
          Join us for a weekend by the sea, on the grass courts of the old Newport Casino, beneath the
          clock tower and the shingled porches, as late summer turns to fall.
        </p>
        <div className="theme-buttons">
          <button type="button">RSVP</button>
          <button type="button" className="theme-button--secondary">
            View schedule
          </button>
        </div>
      </div>

      <article className="theme-card">
        <p className="theme-eyebrow">Saturday · 5:30 pm</p>
        <h2>Ceremony on Center Court</h2>
        <p>
          Lawn attire, flat shoes kindly encouraged. Cocktails follow on the Horseshoe Piazza. <a href="#/theme">Directions</a>
        </p>
      </article>

      <div className="theme-specs">
        <h3>Fonts</h3>
        <p>
          Display: {direction.display}
          <br />
          Body: {direction.body}
          <br />
          Accent: {direction.script}
        </p>
        <h3>Palette</h3>
        <ul className="theme-swatches">
          {Object.entries(p).map(([name, hex]) => (
            <li key={name}>
              <span className="theme-swatch" style={{ background: hex }} />
              <code>{name}</code> {hex}
            </li>
          ))}
        </ul>
        <h3>Contrast (WCAG AA needs 4.5)</h3>
        <ul className="theme-checks">
          {checks.map(([label, fg, bg]) => {
            const ratio = contrast(fg, bg);
            return (
              <li key={label}>
                {label}: {ratio.toFixed(2)} {ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : 'fails'}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export default function ThemePreview() {
  useDirectionFonts();
  return (
    <div className="theme-preview">
      <p className="theme-preview__intro">
        Theme candidates for the wedding site. The site currently uses <strong>Chambord</strong>. All of them are written up in docs/themes.md.
      </p>
      <div className="theme-grid">
        {DIRECTIONS.map((d) => (
          <DirectionColumn key={d.name} direction={d} />
        ))}
      </div>
    </div>
  );
}

/**
 * Theme palettes for the Admin page's Themes tab, where Debbie can compare them. Looking only: none
 * of these is applied to the site from here. The site's own colors are the tokens in
 * src/styles/index.css (Harbor Regatta, and Strawberry Matcha behind ?theme=matcha); keep the two
 * presets below in step with them. The custom palette is edited by admins and stored in `settings`
 * (`theme_custom`, as JSON). Shared by the site and the Worker, so it stays free of browser- and
 * Worker-only APIs.
 */

/** The colors a palette sets, by the site's token roles. Text on primary fills uses `surface`. */
export const PALETTE_COLORS = [
  'bg',
  'surface',
  'text',
  'muted',
  'primary',
  'secondary',
  'accent',
  'border',
  'court',
  'ink',
  'bandAccent',
] as const;
export type PaletteColor = (typeof PALETTE_COLORS)[number];

export type Palette = Record<PaletteColor, string> & {
  /** How strongly `court` tints the Schedule's stripes over `bg`, in percent. */
  courtTint: number;
};

/** What each color is for, as the Themes tab labels it. */
export const COLOR_LABELS: Record<PaletteColor, { name: string; use: string }> = {
  bg: { name: 'Background', use: 'the page' },
  surface: { name: 'Surface', use: 'cards, inputs, text on buttons' },
  text: { name: 'Text', use: 'body copy' },
  muted: { name: 'Muted', use: 'secondary text' },
  primary: { name: 'Primary', use: 'headings, links, buttons' },
  secondary: { name: 'Secondary', use: 'hovers, second buttons' },
  accent: { name: 'Accent', use: 'small text, rules, ornaments' },
  border: { name: 'Border', use: 'lines (never text)' },
  court: { name: 'Stripes', use: 'the Schedule’s mown bands' },
  ink: { name: 'Dark band', use: 'the welcome band under the photo (text on it uses surface)' },
  bandAccent: { name: 'Band accent', use: 'the signature and flourishes on the dark band' },
};

export const COURT_TINT_RANGE = { min: 0, max: 30 } as const;

export const HARBOR_REGATTA: Palette = {
  bg: '#F4F1EA',
  surface: '#FFFFFF',
  text: '#15223B',
  muted: '#4E5A6E',
  primary: '#1B2F4E',
  secondary: '#46698E',
  accent: '#84622A',
  border: '#D6D0C2',
  court: '#3D6A40',
  courtTint: 7,
  ink: '#0E1A2E',
  bandAccent: '#F4F1EA',
};

export const STRAWBERRY_MATCHA: Palette = {
  bg: '#FEF8EF',
  surface: '#FFFFFF',
  text: '#232C21',
  muted: '#464C3F',
  primary: '#3D4B3A',
  secondary: '#6B3937',
  accent: '#6E3A3F',
  border: '#D3A19F',
  court: '#1E3A30',
  courtTint: 14,
  ink: '#1C2519',
  bandAccent: '#ECC4C3',
};

/** Debbie's brief: hunter green and white stripes, chartreuse, Chambord red and pink. */
export const CHAMBORD: Palette = {
  bg: '#FFFFFF',
  surface: '#FFF4F6',
  text: '#1E3324',
  muted: '#4F5B53',
  primary: '#355E3B',
  secondary: '#7A1F3D',
  accent: '#9E3560',
  border: '#F2BFCD',
  court: '#355E3B',
  courtTint: 22,
  ink: '#1F3B26',
  bandAccent: '#C8D64F',
};

/**
 * Center Court, from docs/themes.md (not one of the site's themes): clubhouse green and ivory, tennis
 * purple, brass. Stripes at 5% (7% would drop accent text below AA) and a deep green band.
 */
export const CENTER_COURT: Palette = {
  bg: '#F7F3E8',
  surface: '#FFFDF7',
  text: '#1E2B22',
  muted: '#56604F',
  primary: '#1F4D36',
  secondary: '#4B2A5C',
  accent: '#8A6324',
  border: '#DCD3BE',
  court: '#3D6A40',
  courtTint: 5,
  ink: '#12301F',
  bandAccent: '#C9A45C',
};

/** The custom palette until an admin saves one: Center Court, to start from. */
export const DEFAULT_CUSTOM_PALETTE: Palette = { ...CENTER_COURT };

const HEX = /^#[0-9a-f]{6}$/i;

/** Checks an edited palette; returns it with upper-case hex values, or an error message. */
export function validatePalette(input: unknown): { value: Palette } | { error: string } {
  const raw = (input ?? {}) as Partial<Record<keyof Palette, unknown>>;
  const value = { ...DEFAULT_CUSTOM_PALETTE };
  for (const key of PALETTE_COLORS) {
    // Palettes saved before the band accent existed keep the default one.
    if (key === 'bandAccent' && raw[key] === undefined) continue;
    const color = typeof raw[key] === 'string' ? raw[key].trim() : '';
    if (!HEX.test(color)) return { error: `${COLOR_LABELS[key].name} must be a color like #1B2F4E.` };
    value[key] = color.toUpperCase();
  }
  const tint = raw.courtTint;
  const { min, max } = COURT_TINT_RANGE;
  if (typeof tint !== 'number' || !Number.isInteger(tint) || tint < min || tint > max) {
    return { error: `Stripe strength must be a whole number from ${min} to ${max}.` };
  }
  value.courtTint = tint;
  return { value };
}

function channels(hex: string): [number, number, number] {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
}

/** `a` laid over `b` at `percent` opacity, as #RRGGBB (what CSS color-mix in srgb gives). */
export function mixColors(a: string, percent: number, b: string): string {
  const p = percent / 100;
  const [ar, ag, ab] = channels(a);
  const [br, bg, bb] = channels(b);
  const mix = (x: number, y: number) => Math.round(x * p + y * (1 - p)).toString(16).padStart(2, '0');
  return `#${mix(ar, br)}${mix(ag, bg)}${mix(ab, bb)}`.toUpperCase();
}

/** WCAG 2 contrast ratio of two #RRGGBB colors (1 to 21). */
export function contrastRatio(a: string, b: string): number {
  const luminance = (hex: string) => {
    const [r, g, bl] = channels(hex).map((c) => {
      const v = c / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** The color of the Schedule's tinted stripe for a palette. */
export const stripeColor = (palette: Palette) => mixColors(palette.court, palette.courtTint, palette.bg);

/** A theme's four faces, by the site's --font-* roles, as Google Fonts family names. */
export interface ThemeFonts {
  display: string;
  body: string;
  accent: string;
  script: string;
}

/** Harbor Regatta's fonts (the previous default). Strawberry Matcha uses them too. */
export const HARBOR_FONTS: ThemeFonts = {
  display: 'Playfair Display',
  body: 'Source Sans 3',
  accent: 'Cormorant SC',
  script: 'Pinyon Script',
};

/** Chambord's fonts, the site's own (loaded by index.html): a high-contrast Didone, airy capitals
 *  and a looser script. */
export const CHAMBORD_FONTS: ThemeFonts = {
  display: 'Bodoni Moda',
  body: 'Source Sans 3',
  accent: 'Italiana',
  script: 'Great Vibes',
};

const HARBOR_FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;1,500&family=Cormorant+SC:wght@500&family=Pinyon+Script&display=swap';

/** Stylesheets for preview themes whose fonts differ from the site's (keyed by data-theme value). */
export const THEME_FONTS: Partial<Record<string, string>> = {
  harbor: HARBOR_FONTS_URL,
  matcha: HARBOR_FONTS_URL,
};

/** The --font-* stacks for a set of faces (fallbacks match index.css). */
export function fontStacks(f: ThemeFonts): Record<'--font-display' | '--font-body' | '--font-accent' | '--font-script', string> {
  return {
    '--font-display': `'${f.display}', Georgia, serif`,
    '--font-body': `'${f.body}', system-ui, sans-serif`,
    '--font-accent': `'${f.accent}', Georgia, serif`,
    '--font-script': `'${f.script}', cursive`,
  };
}

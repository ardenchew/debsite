/**
 * Theme palettes for the Admin page's Themes tab, where Debbie can compare them. Looking only: none
 * of these is applied to the site from here. The site's own colors are the tokens in
 * src/styles/index.css (Chambord, with Harbor Regatta and Strawberry Matcha behind ?theme=); keep
 * the presets below in step with them. The custom palette is edited by admins and stored in `settings`
 * (`theme_custom`, as JSON). Shared by the site and the Worker, so it stays free of browser- and
 * Worker-only APIs.
 */

import {
  CENTER_COURT_FONTS,
  CHAMBORD_FONTS,
  FONT_ROLES,
  fontStacks,
  HARBOR_FONTS,
  validateFonts,
  type ThemeFonts,
} from './fonts';

export * from './fonts';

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
  /** The four faces (Google Fonts from FONT_OPTIONS). */
  fonts: ThemeFonts;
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
  fonts: HARBOR_FONTS,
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
  fonts: HARBOR_FONTS,
};

/** The site's theme (the user's palette, 2026-12-17): hunter green on sailcloth, a dusty rose. */
export const CHAMBORD: Palette = {
  bg: '#F4F1EA',
  surface: '#FFFFFF',
  text: '#1E3324',
  muted: '#4F5B53',
  primary: '#355E3B',
  // The user's rose is #BB8587; as text it fails AA (2.7:1), so the site uses it deepened.
  secondary: '#874651',
  accent: '#874651',
  border: '#A4A27F',
  court: '#365E3B',
  courtTint: 18,
  ink: '#203B26',
  bandAccent: '#F4F1EA',
  fonts: CHAMBORD_FONTS,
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
  fonts: CENTER_COURT_FONTS,
};

/** The custom palette until an admin saves one: Center Court, to start from. */
export const DEFAULT_CUSTOM_PALETTE: Palette = { ...CENTER_COURT, fonts: { ...CENTER_COURT_FONTS } };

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
  // Palettes saved before fonts could be picked keep the default fonts.
  if (raw.fonts !== undefined) {
    const fonts = validateFonts(raw.fonts);
    if ('error' in fonts) return fonts;
    value.fonts = fonts.value;
  }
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

/**
 * A palette as a short URL value: its colors' hex digits in PALETTE_COLORS order, then the stripe
 * strength, joined by dashes, then `_` and its four font names joined by `~`
 * (e.g. F7F3E8-FFFDF7-…-5_Cormorant Garamond~Lato~Cormorant SC~Pinyon Script). Used by
 * ?theme=custom&palette=… so an admin can see a palette on the site without saving anything.
 * URL-encode it in a link.
 */
export function encodePalette(p: Palette): string {
  const colors = [...PALETTE_COLORS.map((key) => p[key].replace('#', '')), String(p.courtTint)].join('-');
  return `${colors}_${FONT_ROLES.map((role) => p.fonts[role]).join('~')}`;
}

/** The palette in a ?palette= value, or null if it isn't a valid one. */
export function decodePalette(value: string): Palette | null {
  const [colors, fonts] = value.split('_');
  const parts = colors.split('-');
  if (parts.length !== PALETTE_COLORS.length + 1) return null;
  const raw: Record<string, unknown> = { courtTint: Number(parts[PALETTE_COLORS.length]) };
  PALETTE_COLORS.forEach((key, i) => {
    raw[key] = `#${parts[i]}`;
  });
  if (fonts) {
    const names = fonts.split('~');
    raw.fonts = Object.fromEntries(FONT_ROLES.map((role, i) => [role, names[i]]));
  }
  const checked = validatePalette(raw);
  return 'error' in checked ? null : checked.value;
}

/**
 * Every --color-* and --font-* token the site uses, derived from a palette, for showing a custom palette on the
 * site. Tokens the palette doesn't name are mixed from the ones it does: text on fills and on the
 * dark band uses surface, the band's muted text is surface softened toward ink, and the collage's
 * grass is the court color.
 */
export function paletteSiteTokens(p: Palette): Record<string, string> {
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
    '--color-ink-glow': mixColors(p.ink, 55, p.primary),
    '--color-on-dark': p.surface,
    '--color-on-dark-muted': mixColors(p.surface, 80, p.ink),
    '--color-accent-on-dark': p.bandAccent,
    '--color-shadow': mixColors(p.ink, 40, '#000000'),
    '--color-paper': mixColors(p.bg, 60, p.surface),
    '--color-grass': p.court,
    '--color-court': p.court,
    '--court-tint': `${p.courtTint}%`,
    ...fontStacks(p.fonts),
  };
}

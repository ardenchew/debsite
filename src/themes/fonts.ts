/**
 * Fonts for the Themes tab: each theme's four faces by the site's --font-* roles, and the Google
 * Fonts an admin can pick from for the custom palette. Shared by the site and the Worker (which
 * checks a saved choice against these lists), so it stays free of browser- and Worker-only APIs.
 */

export const FONT_ROLES = ['display', 'body', 'accent', 'script'] as const;
export type FontRole = (typeof FONT_ROLES)[number];

/** A theme's four faces, by the site's --font-* roles, as Google Fonts family names. */
export type ThemeFonts = Record<FontRole, string>;

export const FONT_ROLE_LABELS: Record<FontRole, { name: string; sample: string }> = {
  display: { name: 'Headings', sample: 'Ceremony on Center Court' },
  body: { name: 'Body', sample: 'We are so glad you are here in Newport.' },
  accent: { name: 'Small capitals', sample: 'Newport, Rhode Island' },
  script: { name: 'Script', sample: 'Debbie & Devin' },
};

/** The fonts offered for each role, with the Google Fonts `family=` value that loads them. */
export const FONT_OPTIONS: Record<FontRole, { name: string; family: string }[]> = {
  display: [
    { name: 'Bodoni Moda', family: 'Bodoni+Moda:ital,opsz,wght@0,6..96,400..600;1,6..96,400..500' },
    { name: 'Playfair Display', family: 'Playfair+Display:ital,wght@0,500;0,600;1,500' },
    { name: 'Cormorant Garamond', family: 'Cormorant+Garamond:ital,wght@0,500;0,600;1,500' },
    { name: 'Fraunces', family: 'Fraunces:ital,wght@0,500;0,600;1,500' },
    { name: 'DM Serif Display', family: 'DM+Serif+Display:ital@0;1' },
    { name: 'Gilda Display', family: 'Gilda+Display' },
    { name: 'Libre Caslon Display', family: 'Libre+Caslon+Display' },
    { name: 'Cinzel', family: 'Cinzel:wght@400..600' },
    { name: 'Marcellus', family: 'Marcellus' },
  ],
  body: [
    { name: 'Source Sans 3', family: 'Source+Sans+3:ital,wght@0,400;0,600;1,400' },
    { name: 'Lato', family: 'Lato:ital,wght@0,400;0,700;1,400' },
    { name: 'Jost', family: 'Jost:ital,wght@0,400;0,600;1,400' },
    { name: 'Nunito Sans', family: 'Nunito+Sans:ital,wght@0,400;0,600;1,400' },
    { name: 'Karla', family: 'Karla:ital,wght@0,400;0,600;1,400' },
    { name: 'Lora', family: 'Lora:ital,wght@0,400;0,600;1,400' },
    { name: 'EB Garamond', family: 'EB+Garamond:ital,wght@0,400;0,600;1,400' },
    { name: 'Crimson Pro', family: 'Crimson+Pro:ital,wght@0,400;0,600;1,400' },
  ],
  accent: [
    { name: 'Italiana', family: 'Italiana' },
    { name: 'Cormorant SC', family: 'Cormorant+SC:wght@500' },
    { name: 'Playfair Display SC', family: 'Playfair+Display+SC' },
    { name: 'Cinzel', family: 'Cinzel:wght@400..600' },
    { name: 'Marcellus SC', family: 'Marcellus+SC' },
    { name: 'Forum', family: 'Forum' },
  ],
  script: [
    { name: 'Great Vibes', family: 'Great+Vibes' },
    { name: 'Pinyon Script', family: 'Pinyon+Script' },
    { name: 'Italianno', family: 'Italianno' },
    { name: 'Parisienne', family: 'Parisienne' },
    { name: 'Allura', family: 'Allura' },
    { name: 'Alex Brush', family: 'Alex+Brush' },
    { name: 'Tangerine', family: 'Tangerine:wght@400;700' },
    { name: 'Petit Formal Script', family: 'Petit+Formal+Script' },
  ],
};

/** The site's fonts (loaded by index.html): Chambord's. */
export const CHAMBORD_FONTS: ThemeFonts = {
  display: 'Playfair Display',
  body: 'EB Garamond',
  accent: 'Cormorant SC',
  script: 'Pinyon Script',
};

/** Harbor Regatta's and Strawberry Matcha's fonts: the site's, with a sans-serif body. */
export const HARBOR_FONTS: ThemeFonts = {
  display: 'Playfair Display',
  body: 'Source Sans 3',
  accent: 'Cormorant SC',
  script: 'Pinyon Script',
};

/** The fonts Chambord first had (Debbie's brief): a high-contrast Didone, airy capitals and a
 *  looser script. Kept as a set to compare; the theme now uses CHAMBORD_FONTS. */
export const FIRST_CHAMBORD_FONTS: ThemeFonts = {
  display: 'Bodoni Moda',
  body: 'Source Sans 3',
  accent: 'Italiana',
  script: 'Great Vibes',
};

/** Center Court's fonts, from docs/themes.md (its accent face is the script). */
export const CENTER_COURT_FONTS: ThemeFonts = {
  display: 'Cormorant Garamond',
  body: 'Lato',
  accent: 'Cormorant SC',
  script: 'Pinyon Script',
};

/** The Google Fonts stylesheet for some offered fonts (unknown names are skipped). */
export function fontsHref(names: string[]): string {
  const families = new Set<string>();
  for (const name of names) {
    for (const role of FONT_ROLES) {
      const option = FONT_OPTIONS[role].find((o) => o.name === name);
      if (option) families.add(option.family);
    }
  }
  return `https://fonts.googleapis.com/css2?${[...families].map((f) => `family=${f}`).join('&')}&display=swap`;
}

/** Stylesheets for preview themes whose fonts differ from the site's (keyed by data-theme value).
 *  Harbor Regatta and Strawberry Matcha need only their body face; index.html loads the rest. */
export const THEME_FONTS: Partial<Record<string, string>> = {
  harbor: fontsHref([HARBOR_FONTS.body]),
  matcha: fontsHref([HARBOR_FONTS.body]),
};

/** Fallbacks by role, matching index.css. */
const FALLBACKS: Record<FontRole, string> = {
  display: 'Georgia, serif',
  body: 'system-ui, sans-serif',
  accent: 'Georgia, serif',
  script: 'cursive',
};

/** One role's font-family stack. */
export function fontStack(role: FontRole, name: string): string {
  return `'${name}', ${FALLBACKS[role]}`;
}

/** The --font-* stacks for a set of faces. */
export function fontStacks(f: ThemeFonts): Record<`--font-${FontRole}`, string> {
  return {
    '--font-display': fontStack('display', f.display),
    '--font-body': fontStack('body', f.body),
    '--font-accent': fontStack('accent', f.accent),
    '--font-script': fontStack('script', f.script),
  };
}

/** A font choice checked against the offered lists, or an error message. */
export function validateFonts(input: unknown): { value: ThemeFonts } | { error: string } {
  const raw = (input ?? {}) as Partial<Record<FontRole, unknown>>;
  const value = {} as ThemeFonts;
  for (const role of FONT_ROLES) {
    const name = raw[role];
    if (typeof name !== 'string' || !FONT_OPTIONS[role].some((o) => o.name === name)) {
      return { error: `Pick one of the offered fonts for ${FONT_ROLE_LABELS[role].name.toLowerCase()}.` };
    }
    value[role] = name;
  }
  return { value };
}

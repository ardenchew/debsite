/**
 * Preview themes on the live site without changing the default. Open the site with
 * `?theme=chambord` or `?theme=matcha` (before or after the `#`, e.g. /debsite/?theme=matcha#/home
 * or /debsite/#/home?theme=matcha): it sets <html data-theme="…">, whose tokens in index.css
 * override the default theme, and loads that theme's fonts if it has its own.
 * `?theme=custom&palette=…` shows any palette (the Admin page's Themes tab builds these links, see
 * encodePalette): its tokens are set inline on <html>. Nothing is saved anywhere but this browser,
 * which remembers the choice until `?theme=default` (the banner's "Back to" link).
 * Everyone who never opens such a link sees the default (Harbor Regatta). An old `harbor` choice in
 * localStorage is no longer a preview theme, so it simply falls back to the default.
 */

import { decodePalette, fontsHref, paletteSiteTokens, THEME_FONTS, type Palette } from './themes/shared';
import { loadFonts } from './themes/loadFonts';

const THEMES = ['chambord', 'matcha'] as const;
type Theme = (typeof THEMES)[number];

const THEME_NAMES: Record<Theme | 'custom', string> = {
  chambord: 'Chambord',
  matcha: 'Strawberry Matcha',
  custom: 'a custom palette',
};

/** The site's own theme, for the preview banner. */
export const DEFAULT_THEME_NAME = 'Harbor Regatta';

const STORAGE_KEY = 'debsite-theme';

type Preview = { theme: Theme } | { theme: 'custom'; palette: Palette };

function isTheme(value: string | null): value is Theme {
  return THEMES.includes(value as Theme);
}

/** A URL parameter, from the real query string or the hash route's own query. */
function urlParam(name: string): string | null {
  const fromSearch = new URLSearchParams(window.location.search).get(name);
  if (fromSearch !== null) return fromSearch;
  const hashQuery = window.location.hash.split('?')[1];
  return hashQuery ? new URLSearchParams(hashQuery).get(name) : null;
}

/** A preview from a theme name and, for custom, its encoded palette; null for the default. */
function parse(theme: string | null, palette: string | null): Preview | null {
  if (isTheme(theme)) return { theme };
  if (theme === 'custom' && palette) {
    const decoded = decodePalette(palette);
    if (decoded) return { theme: 'custom', palette: decoded };
  }
  return null;
}

function readStored(): Preview | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;
    const colon = stored.indexOf(':');
    if (colon === -1) return parse(stored, null);
    return parse(stored.slice(0, colon), stored.slice(colon + 1));
  } catch {
    return null; // storage blocked (private mode, settings): just don't remember
  }
}

function store(theme: string | null, palette: string | null) {
  try {
    if (theme === 'custom' && palette) localStorage.setItem(STORAGE_KEY, `custom:${palette}`);
    else if (theme) localStorage.setItem(STORAGE_KEY, theme);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // storage blocked: the theme still applies for this page load
  }
}

let active: Preview | null = null;

/** Run once before the first render, so the page never paints in the wrong theme. */
export function applyPreviewTheme() {
  const param = urlParam('theme');
  let preview: Preview | null;
  if (param !== null) {
    const palette = urlParam('palette');
    preview = parse(param, palette);
    store(preview ? param : null, palette);
  } else {
    preview = readStored();
  }
  active = preview;

  const root = document.documentElement;
  if (!preview) {
    delete root.dataset.theme;
    return;
  }
  root.dataset.theme = preview.theme;
  if (preview.theme === 'custom') {
    for (const [name, value] of Object.entries(paletteSiteTokens(preview.palette))) {
      root.style.setProperty(name, value);
    }
    loadFonts(fontsHref(Object.values(preview.palette.fonts)));
  } else {
    const fonts = THEME_FONTS[preview.theme];
    if (fonts) loadFonts(fonts);
  }
}

/** The name of the theme being previewed in this browser, or null on the site's own theme. */
export function previewThemeName(): string | null {
  return active ? THEME_NAMES[active.theme] : null;
}

/** The current page with the preview turned off (`?theme=default`). */
export function exitPreviewHref(): string {
  const [route] = window.location.hash.split('?');
  return `${window.location.pathname}?theme=default${route || '#/home'}`;
}

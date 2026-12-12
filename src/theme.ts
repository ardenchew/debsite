/**
 * Preview themes on the live site without changing the default. Open the site with
 * `?theme=harbor` or `?theme=matcha` (before or after the `#`, e.g. /debsite/?theme=matcha#/home
 * or /debsite/#/home?theme=matcha): it sets <html data-theme="…">, whose tokens in index.css
 * override the default theme, loads that theme's fonts if it has its own, and remembers the choice
 * in this browser. `?theme=default` goes back.
 * Everyone who never opens such a link sees the default (Chambord). An old `chambord` choice in
 * localStorage is no longer a preview theme, so it simply falls back to the default.
 */

import { THEME_FONTS } from './themes/shared';
import { loadFonts } from './themes/loadFonts';

const THEMES = ['harbor', 'matcha'] as const;
type Theme = (typeof THEMES)[number];

const STORAGE_KEY = 'debsite-theme';

function isTheme(value: string | null): value is Theme {
  return THEMES.includes(value as Theme);
}

/** The `theme` URL parameter, from the real query string or the hash route's own query. */
function themeParam(): string | null {
  const fromSearch = new URLSearchParams(window.location.search).get('theme');
  if (fromSearch !== null) return fromSearch;
  const hashQuery = window.location.hash.split('?')[1];
  return hashQuery ? new URLSearchParams(hashQuery).get('theme') : null;
}

function readStored(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null; // storage blocked (private mode, settings): just don't remember
  }
}

function store(theme: Theme | null) {
  try {
    if (theme) localStorage.setItem(STORAGE_KEY, theme);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // storage blocked: the theme still applies for this page load
  }
}

/** Run once before the first render, so the page never paints in the wrong theme. */
export function applyPreviewTheme() {
  const param = themeParam();
  if (param !== null) store(isTheme(param) ? param : null);
  const theme = param !== null ? param : readStored();
  if (isTheme(theme)) {
    document.documentElement.dataset.theme = theme;
    const fonts = THEME_FONTS[theme];
    if (fonts) loadFonts(fonts);
  } else {
    delete document.documentElement.dataset.theme;
  }
}

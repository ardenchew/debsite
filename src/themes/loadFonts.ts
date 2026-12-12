/**
 * Loads a Google Fonts stylesheet once (browser only). Preview themes with their own fonts use it,
 * so the default site only ever downloads its own fonts (the <link> in index.html).
 */
export function loadFonts(href: string) {
  if (document.querySelector(`link[data-theme-fonts="${CSS.escape(href)}"]`)) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  link.dataset.themeFonts = href;
  document.head.appendChild(link);
}

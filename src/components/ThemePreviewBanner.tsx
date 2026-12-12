import { DEFAULT_THEME_NAME, exitPreviewHref, previewThemeName } from '../theme';

/**
 * A small fixed note while this browser is previewing a theme (?theme=…, see src/theme.ts), so the
 * preview is never mistaken for the real site, with a link back to the site's own theme. Only this
 * browser sees the preview; nothing is saved.
 */
export function ThemePreviewBanner() {
  const name = previewThemeName();
  if (!name) return null;
  return (
    <div className="theme-preview-banner" role="status">
      <span>
        Previewing <strong>{name}</strong>, only in this browser.
      </span>
      <a
        href={exitPreviewHref()}
        onClick={(e) => {
          // Work out the page at click time: the hash route may have changed since this rendered.
          e.preventDefault();
          window.location.assign(exitPreviewHref());
        }}
      >
        Back to {DEFAULT_THEME_NAME}
      </a>
    </div>
  );
}

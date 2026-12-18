# debsite Project Notes

Wedding website for Debbie. The data layer (D1 database, Worker API, API client, contexts and
hooks) follows ardenchew/wed; the pages and visual design are deliberately this site's own, so
don't copy wed's components or styles without asking.

## Run it

```bash
cp .env.example .env   # without it, VITE_CLOUDINARY_CLOUD_NAME is unset and images won't load
npm install
npm run api:dev        # API + local database on :8787 (the `debsite-api` launch config)
npm run dev            # http://localhost:5173/
```

Local test data (guest password `guest123`, admin password `DeezNups`) is in `seed/local.sql`,
which `api:dev` loads into the local database only.

## Secrets

Everything prefixed `VITE_` is inlined into the public JS bundle. Never put a secret in a `VITE_`
variable, and never copy a real `.env` into `.env.example`. This repo is public: the real guest and
admin passwords must never be written into any tracked file (code, migrations, seed, docs).

## API and database

The API is a Cloudflare Worker (`worker/`, config in `wrangler.jsonc`) using the `debsite` D1
database: guests, events, invitations (`guest_events`), RSVPs and `settings`. RSVPs are all-or-nothing
per guest (one answer covers every event they're invited to), with a mobile number, an optional
dietary note (`guest_rsvps.dietary`) and, for guests coming to the dinner, a main course. The dinner
menu (one to four dishes with stable ids, their names and descriptions, and which event is the
dinner) is the `dinner_menu` setting, edited on the Admin page (`src/rsvp/menu.ts`). Saving a menu
without a dish clears that choice for the guests who made it, so they're asked to choose again.

Sign-in: every guest uses one shared guest password (`settings.guest_password`, set on the Admin
page). Guests with `is_admin = 1` who sign in with the admin password (`settings.admin_password`, also
changed on the Admin page, never returned by the API) get an admin session; `requireAdmin` checks
the session, not just the role. The two passwords must differ, or any guest could sign in as an
admin. There are no Worker secrets. `migrations/0001_init.sql`'s comments predate this.

Types and validation shared by the site and the Worker live in `src/*/shared.ts` and must stay free
of browser- and Worker-only APIs. Schema changes go in a new numbered file in `migrations/`; never edit one that has been
applied. Migrations must not seed data, because they also run against the real database: test
data belongs in `seed/local.sql`.

Never run `npm run api:migrate`, `npm run api:deploy`, `npm run deploy`, or any
`wrangler ... --remote` command without asking: they change the real database, the live API or
the live site.

When a change needs both a new API and a new site, they deploy in this order: `npm run api:migrate`,
then `npm run api:deploy`, then `npm run deploy`.

## Visual design

The venue is the International Tennis Hall of Fame (the old Newport Casino) in Newport, Rhode
Island. The vibe: Wimbledon, classy, late summer into fall, Newport coastal, old-money resort town.
It should read as an elegant invitation, not a themed party: grass-court greens, cream and ivory,
a touch of tennis purple, harbor navy, and warm fall accents (brass, rust, hydrangea) used sparingly.

The theme lives in design tokens at the top of `src/styles/index.css`. Style with them; never
hard-code a color or font family elsewhere:

- Colors: `--color-bg`, `--color-surface`, `--color-text`, `--color-muted`, `--color-primary`,
  `--color-secondary`, `--color-accent`, `--color-border`, `--color-ornament`, `--color-on-primary`
  (text on primary or secondary fills). `--color-border` is decorative only, never for text.
  `--color-accent` is for small text, rules and focus rings, not large fills. `--color-ornament` is
  for purely decorative rules, frames and ornaments, never text or controls.
- Fonts: `--font-display` (headings), `--font-body` (everything else), `--font-accent` (a
  small-caps or script face for an occasional flourish line, never body copy), `--font-script`
  (an engraved-invitation cursive for display lines such as the menu's name, never body
  copy or small text), `--font-title` (engraved capitals for section titles, set in uppercase;
  not yet an Admin theme editor role, so every theme shares it), `--font-accent-text` (Cormorant,
  Cormorant SC's upright lowercase sibling, for the sign-in page's prompts and fields; also shared
  by every theme), `--font-print` (Libre Baskerville, only for the line set over the save the date). They load from Google Fonts via the `<link>` in
  `index.html`; changing a font means changing both.

Current theme, "Chambord" (the user's palette, a provisional pick; the user may switch): bg `#F4F1EA`,
surface `#FFFFFF`, text `#1E3324`, muted `#4F5B53`, primary (hunter green) `#355E3B`, secondary and
accent `#874651` (the user's rose `#BB8587`, deepened to pass as text, keeping its pink), `--color-ornament` `#BB8587`
(the rose as chosen, decorative rules and ornaments only), border (olive) `#A4A27F`; Playfair Display
/ Source Sans 3 / Cormorant SC / Pinyon Script. The previous default, "Harbor Regatta" (navy,
sailcloth, hydrangea, brass, same fonts), is the `?theme=harbor` preview. Every candidate theme, with hex values, fonts, Google Fonts URLs and contrast
ratios, are kept in `docs/themes.md`: keep that file in step when the theme changes. The others
are "Strawberry Matcha", "Center Court" (green, ivory, tennis purple, brass) and "Shingle & Rust"
(green, rust, wheat). The temporary `#/theme` page (`src/pages/ThemePreview.tsx`, `.theme-*` styles, not in the
menu) shows them side by side; once the theme is final, delete that page, its route and its
styles, but keep `docs/themes.md`. A candidate can be previewed on the real site without changing the
default: `?theme=harbor` or `?theme=matcha` sets `<html data-theme="…">` (`src/theme.ts`, which
also loads a preview theme's own fonts), whose overrides follow `:root` in `src/styles/index.css`.
Style through the tokens and a preview theme works everywhere.
The Admin page's Themes tab compares palettes and fonts for Debbie without applying them for guests
(presets in `src/themes/shared.ts`, keep them in step with the CSS; an editable custom one, colors and
fonts, in `settings`); its "See it on the site" links preview a theme, Custom included, in the
admin's own browser only (`?theme=custom&palette=…`). Any new text and background pairing must pass WCAG AA (4.5:1,
or 3:1 for large text).

## Hosting

GitHub Pages with the custom domain https://meetthefishers.com (`public/CNAME`), so Vite's `base` is
`/` and the router uses hash URLs. `ardenchew.github.io/debsite/` redirects to the domain. DNS is on
Cloudflare (records set to DNS only, not proxied); README.md has the records. The API's
`SITE_ORIGINS` in `wrangler.jsonc` must list every origin the site is served from.

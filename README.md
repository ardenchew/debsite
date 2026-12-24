# debsite

Wedding website for Debbie. React 19 + TypeScript, built with Vite, images served from
Cloudinary (the `debsite/` folder of the `arden-wed` cloud), hosted on GitHub Pages at
https://meetthefishers.com.

Guests, events, RSVPs and the guest password live in a Cloudflare D1 database (`debsite`) behind
a small Cloudflare Worker (`debsite-api`, at https://debsite-api.ardenchew.workers.dev). The data
layer follows [ardenchew/wed](https://github.com/ardenchew/wed); the pages and look are this
site's own.

Pages: sign-in, Home, Schedule, RSVP, Gifts and Admin (`src/pages/`). They're plain placeholders
that prove sign-in, events, RSVPs and images work end to end. Replace them with the real design.

## Passwords

Guests sign in by typing their name, picking themselves, and entering a password:

- **Guest password**: one password for every guest. It lives in the database (`settings` table)
  and admins change it on the Admin page. Changing it signs every guest out.
- **Admin password**: also in the `settings` table (`admin_password`), changed on the Admin page
  (changing it signs every admin out). It must differ from the guest password. Guests marked
  `is_admin` who sign in with it get the Admin page; with the guest password they see the site like any guest.
- **A guest's own password** (optional): set in the guest's Edit window on the Admin page, and stored
  as `guests.password`. Only it works for that guest, not the shared one; clear it to put them back
  on the shared one. It must differ from the admin password, and admins can't have one.

No real password belongs anywhere in this repo: it's public.

## Run locally

```bash
cp .env.example .env
npm install
npm run api:dev   # API + local database on http://localhost:8787 (no Cloudflare login needed)
npm run dev       # the site, in a second terminal
```

Then open http://localhost:5173/. Sign-in needs the API running. `api:dev` applies
`migrations/` to a local database under `.wrangler/` and loads the test data in `seed/local.sql`
(guest password `guest123` for anyone; admin password `DeezNups` for any of the four admins).

## First-time setup (once)

1. **GitHub Pages**: run `npm run deploy` once (below), then in the repo's Settings → Pages set
   the source to the `gh-pages` branch.
2. **Database**: `npx wrangler login`, then `npm run api:migrate` to create the tables in the real
   `debsite` database. It starts empty: nothing in `seed/` ever goes to it.
3. **API**: `npm run api:deploy` creates the `debsite-api` Worker.
4. **First admins**: add them with SQL, e.g.

   ```bash
   npx wrangler d1 execute debsite --remote --command "INSERT INTO guests (slug, first, last, is_admin, created_at, updated_at) VALUES ('debbie_kwan', 'Debbie', 'Kwan', 1, datetime('now'), datetime('now'))"
   ```

5. **Admin password**: set it once with SQL. Nobody can sign in as an admin until it exists. Start
   the command with a space so zsh (with `HIST_IGNORE_SPACE`) leaves it out of your history:

   ```bash
    npx wrangler d1 execute debsite --remote --command "INSERT INTO settings (key, value, updated_at, updated_by) VALUES ('admin_password', '…', datetime('now'), 'setup') ON CONFLICT (key) DO UPDATE SET value = excluded.value"
   ```

   The same command resets it if every admin forgets it.
6. **Guest password**: sign in as an admin with the admin password and set it on the Admin page.
   Until it's set, only admins can sign in. Other guests and events can be added with SQL or the
   API's `/admin/guests` and `/admin/events` routes until the Admin page can edit them.

## Deploy

**Site** (after merging to `main`; merging alone does not deploy):

```bash
npm run deploy
```

This builds the site and pushes `dist/` to the `gh-pages` branch, which GitHub Pages serves.

**API** (when `worker/`, `migrations/` or the shared `src/*/shared.ts` files changed):

```bash
npm run api:migrate    # apply new files in migrations/ to the real database
npm run api:deploy
```

When a change touches both, ship the API first: **`npm run api:migrate`, then `npm run api:deploy`,
then `npm run deploy`**. The live site calls the live API, so a site that expects a new route or
field breaks for every guest until the API that serves it is out.

## Images

Upload to the `debsite` folder in Cloudinary and use the asset's **public ID** (e.g.
`debsite/schedule/ceremony`) in the code or an event's `image` field. Check that the public ID
really starts with `debsite/`: depending on the account's folder mode, the folder isn't always
part of it. `src/utils/cloudinary.ts` builds the URLs.

## Custom domain (meetthefishers.com)

The site is served from the root of `meetthefishers.com` by GitHub Pages (`public/CNAME`), so
Vite's `base` is `/`. The API stays at `debsite-api.ardenchew.workers.dev` and allows the origins in
`SITE_ORIGINS` in `wrangler.jsonc`, plus any `http://localhost` origin.

**DNS** (Cloudflare dashboard → meetthefishers.com → DNS), every record **DNS only** (grey cloud) so
GitHub can issue the HTTPS certificate:

| Type  | Name  | Content               |
| ----- | ----- | --------------------- |
| A     | `@`   | `185.199.108.153`     |
| A     | `@`   | `185.199.109.153`     |
| A     | `@`   | `185.199.110.153`     |
| A     | `@`   | `185.199.111.153`     |
| AAAA  | `@`   | `2606:50c0:8000::153` |
| AAAA  | `@`   | `2606:50c0:8001::153` |
| AAAA  | `@`   | `2606:50c0:8002::153` |
| AAAA  | `@`   | `2606:50c0:8003::153` |
| CNAME | `www` | `ardenchew.github.io` |

**GitHub Pages** (repo → Settings → Pages): Custom domain `meetthefishers.com`, Enforce HTTPS on.
`ardenchew.github.io/debsite/` redirects to the domain.

If the domain ever changes: update `public/CNAME`, `homepage` in `package.json` and `SITE_ORIGINS`;
run `npm run api:deploy` first, then set the domain in GitHub Pages and `npm run deploy` right away.

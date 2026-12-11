# debsite

Wedding website for Debbie. React 19 + TypeScript, built with Vite, images served from
Cloudinary (the `debsite/` folder of the `arden-wed` cloud), hosted on GitHub Pages at
https://ardenchew.github.io/debsite/ until it moves to a custom domain.

Guests, passwords, events and RSVPs live in a Cloudflare D1 database (`debsite`) behind a small
Cloudflare Worker (`debsite-api`, at https://debsite-api.ardenchew.workers.dev). The data layer
follows [ardenchew/wed](https://github.com/ardenchew/wed); the pages and look are this site's own.

The pages in `src/pages/` are plain placeholders that prove sign-in, events, RSVPs and images work
end to end. Replace them with the real design.

## Run locally

```bash
cp .env.example .env
npm install
npm run api:dev   # API + local database on http://localhost:8787 (no Cloudflare login needed)
npm run dev       # the site, in a second terminal
```

Then open http://localhost:5173/debsite/. Sign-in needs the API running. `api:dev` applies
`migrations/` to a local database under `.wrangler/` and loads the test data in `seed/local.sql`
(logins: `debbie_kwan` / `debbie123`, `arden_chew` / `arden123`, `test_guest` / `test123`).

## First-time setup (once)

1. **GitHub Pages**: run `npm run deploy` once (below), then in the repo's Settings → Pages set
   the source to the `gh-pages` branch.
2. **Database**: `npx wrangler login`, then `npm run api:migrate` to create the tables in the real
   `debsite` database. It starts empty: nothing in `seed/` ever goes to it.
3. **API**: `npm run api:deploy` creates the `debsite-api` Worker.
4. **First guests and events**: until there's an admin page, add them with SQL, e.g.

   ```bash
   npx wrangler d1 execute debsite --remote --command "INSERT INTO guests (slug, first, last, password, is_admin, created_at, updated_at) VALUES ('debbie_kwan', 'Debbie', 'Kwan', 'choose-a-password', 1, datetime('now'), datetime('now'))"
   ```

   Once an admin exists, the API's `/admin/guests` and `/admin/events` routes can add the rest.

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

## Moving to a custom domain

Follow the "Custom domain" section of the wed README, plus:

- `vite.config.ts`: set `base` to `'/'`.
- `public/CNAME`: add it, containing the domain.
- `wrangler.jsonc`: add the domain to `SITE_ORIGINS`, then `npm run api:deploy` **before**
  switching DNS.
- `package.json`: update `homepage`.

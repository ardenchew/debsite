# debsite Project Notes

Wedding website for Debbie. The data layer (D1 database, Worker API, API client, contexts and
hooks) follows ardenchew/wed; the pages and visual design are deliberately this site's own, so
don't copy wed's components or styles without asking.

## Run it

```bash
cp .env.example .env   # without it, VITE_CLOUDINARY_CLOUD_NAME is unset and images won't load
npm install
npm run api:dev        # API + local database on :8787 (the `debsite-api` launch config)
npm run dev            # http://localhost:5173/debsite/
```

Local test data (guest password `guest123`, admin password `admin123`) is in `seed/local.sql`,
which `api:dev` loads into the local database only.

## Secrets

Everything prefixed `VITE_` is inlined into the public JS bundle. Never put a secret in a `VITE_`
variable, and never copy a real `.env` into `.env.example`. This repo is public: the real guest and
admin passwords must never be written into any tracked file (code, migrations, seed, docs).

## API and database

The API is a Cloudflare Worker (`worker/`, config in `wrangler.jsonc`) using the `debsite` D1
database: guests, events, invitations (`guest_events`), RSVPs and `settings`.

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

## Hosting

GitHub Pages at ardenchew.github.io/debsite/, so Vite's `base` is `/debsite/` and the router uses
hash URLs. README.md lists what changes when the site moves to a custom domain.

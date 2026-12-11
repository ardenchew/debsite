-- Test data for the LOCAL database only. `npm run api:dev` loads it after applying migrations/.
-- Never run it against the real database (no --remote): this password is public in this repo.
-- INSERT OR IGNORE keeps re-runs harmless; edit or delete rows in .wrangler/ to reset.

-- Everyone signs in with the guest password below; admins can also use the admin password from
-- .dev.vars (see .dev.vars.example).
INSERT OR IGNORE INTO settings (key, value, updated_at, updated_by) VALUES
  ('guest_password', 'guest123', '2026-12-11T00:00:00.000Z', 'debbie_kwan');

INSERT OR IGNORE INTO guests
  (slug, first, last, nickname, is_admin, party_id, created_at, updated_at)
VALUES
  ('arden_chew',  'Arden',  'Chew',  NULL,  1, NULL,         '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('debbie_kwan', 'Debbie', 'Kwan',  'deb', 1, NULL,         '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('test_guest',  'Test',   'Guest', NULL,  0, 'party_test', '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('plus_one',    'Plus',   'One',   NULL,  0, 'party_test', '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z');

-- Placeholder events (times are UTC; 2027-06-12T23:00Z is 4 PM in Los Angeles).
INSERT OR IGNORE INTO events
  (slug, name, start_time, end_time, location, description, attire, image, map_link, created_at, updated_at)
VALUES
  ('welcome_drinks', 'Welcome Drinks', '2027-06-12T01:00:00.000Z', '2027-06-12T04:00:00.000Z', 'Placeholder Bar',
   'A placeholder event for local testing.', 'Casual', NULL, NULL,
   '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('ceremony', 'Ceremony', '2027-06-12T23:00:00.000Z', NULL, 'Placeholder Venue',
   'A placeholder event for local testing.', 'Formal', NULL, NULL,
   '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z');

-- Everyone is invited to the ceremony; only the admins and the test party to welcome drinks.
INSERT OR IGNORE INTO guest_events (guest_slug, event_slug) VALUES
  ('arden_chew', 'ceremony'), ('debbie_kwan', 'ceremony'), ('test_guest', 'ceremony'), ('plus_one', 'ceremony'),
  ('debbie_kwan', 'welcome_drinks'), ('test_guest', 'welcome_drinks');

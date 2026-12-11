-- Test data for the LOCAL database only. `npm run api:dev` loads it after applying migrations/.
-- Never run it against the real database (no --remote): these passwords are public in this repo.
-- INSERT OR IGNORE keeps re-runs harmless; edit or delete rows in .wrangler/ to reset.

INSERT OR IGNORE INTO guests
  (slug, first, last, nickname, password, is_admin, party_id, created_at, updated_at)
VALUES
  ('arden_chew',  'Arden',  'Chew',  NULL, 'arden123',  1, NULL,           '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('debbie_kwan', 'Debbie', 'Kwan',  'deb', 'debbie123', 1, NULL,         '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('test_guest',  'Test',   'Guest', NULL, 'test123',   0, 'party_test',  '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('plus_one',    'Plus',   'One',   NULL, 'plus123',   0, 'party_test',  '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z');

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

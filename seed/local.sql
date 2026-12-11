-- Test data for the LOCAL database only. `npm run api:dev` loads it after applying migrations/.
-- Never run it against the real database (no --remote): this password is public in this repo.
-- INSERT OR IGNORE keeps re-runs harmless; edit or delete rows in .wrangler/ to reset.

-- Local-only passwords: guests sign in with guest123, admins with admin123. The real ones are set
-- straight in the real database and never written into this repo.
INSERT OR IGNORE INTO settings (key, value, updated_at, updated_by) VALUES
  ('guest_password', 'guest123', '2026-12-11T00:00:00.000Z', 'debbie_kwan'),
  ('admin_password', 'admin123', '2026-12-11T00:00:00.000Z', 'debbie_kwan');

INSERT OR IGNORE INTO guests
  (slug, first, last, nickname, is_admin, party_id, created_at, updated_at)
VALUES
  ('debbie_kwan',  'Debbie',  'Kwan',   NULL, 1, NULL, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('devin_fisher', 'Devin',   'Fisher', NULL, 1, NULL, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('emily_kwan',   'Emily',   'Kwan',   NULL, 1, NULL, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('arden_chew',   'Arden',   'Chew',   NULL, 1, NULL, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('bernice_kwan', 'Bernice', 'Kwan',   NULL, 0, NULL, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z');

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

-- Everyone is invited to the ceremony; Debbie and Bernice to welcome drinks too.
INSERT OR IGNORE INTO guest_events (guest_slug, event_slug) VALUES
  ('debbie_kwan', 'ceremony'), ('devin_fisher', 'ceremony'), ('emily_kwan', 'ceremony'),
  ('arden_chew', 'ceremony'), ('bernice_kwan', 'ceremony'),
  ('debbie_kwan', 'welcome_drinks'), ('bernice_kwan', 'welcome_drinks');

-- Test data for the LOCAL database only. `npm run api:dev` loads it after applying migrations/.
-- Never run it against the real database (no --remote): this password is public in this repo.
-- INSERT OR IGNORE keeps re-runs harmless; edit or delete rows in .wrangler/ to reset.

-- Local-only passwords: guests sign in with guest123, admins with DeezNups. The real ones are set
-- straight in the real database and never written into this repo.
INSERT OR IGNORE INTO settings (key, value, updated_at, updated_by) VALUES
  ('guest_password', 'guest123', '2026-12-11T00:00:00.000Z', 'debbie_kwan'),
  ('admin_password', 'DeezNups', '2026-12-11T00:00:00.000Z', 'debbie_kwan'),
  ('dinner_menu', '{"event":"reception","dishes":[{"id":"steak","name":"Filet of Beef","description":"Local test text: red wine jus, pommes purée"},{"id":"salmon","name":"Atlantic Salmon","description":"Local test text: beurre blanc, haricots verts"},{"id":"veggie","name":"Wild Mushroom Risotto","description":"Local test text: parmesan, fresh herbs (vegetarian)"}]}', '2026-12-11T00:00:00.000Z', 'debbie_kwan');

INSERT OR IGNORE INTO guests
  (slug, first, last, nickname, is_admin, party_id, created_at, updated_at)
VALUES
  ('debbie_kwan',  'Debbie',  'Kwan',   NULL, 1, NULL, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('devin_fisher', 'Devin',   'Fisher', NULL, 1, NULL, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('emily_kwan',   'Emily',   'Kwan',   NULL, 1, NULL, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('arden_chew',   'Arden',   'Chew',   NULL, 1, NULL, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('bernice_kwan', 'Bernice', 'Kwan',   NULL, 0, NULL, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z');

-- The wedding weekend's events. Times are UTC: Newport is on EDT (-04:00) in October, so
-- 2027-10-09T21:00Z is 5 PM in Newport. Descriptions and attire are local test text; the real
-- details are entered on the live Admin page. The welcome party's location is blank and the
-- brunch's is "TBD", so both "location to come" cases show up locally.
INSERT OR IGNORE INTO events
  (slug, name, start_time, end_time, location, description, attire, image, map_link, created_at, updated_at)
VALUES
  ('welcome_party', 'Welcome Party', '2027-10-08T22:00:00.000Z', '2027-10-09T01:00:00.000Z', '',
   'Local test description: drinks and a first hello as everyone arrives in Newport.', 'Cocktail', NULL, NULL,
   '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('ceremony', 'Ceremony', '2027-10-09T21:00:00.000Z', NULL,
   'International Tennis Hall of Fame, Newport, RI',
   'Local test description: the ceremony on the grass courts.', 'Black Tie Optional', NULL,
   'https://www.google.com/maps/search/?api=1&query=International+Tennis+Hall+of+Fame+Newport+RI',
   '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('reception', 'Reception', '2027-10-09T21:30:00.000Z', '2027-10-10T03:00:00.000Z',
   'International Tennis Hall of Fame',
   'Local test description: dinner and dancing.', 'Black Tie Optional', NULL, NULL,
   '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('goodbye_brunch', 'Goodbye Brunch', '2027-10-10T14:00:00.000Z', NULL, 'TBD',
   '', 'Casual', NULL, NULL,
   '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z');

-- Everyone is invited to all four, except Bernice: only the ceremony and reception, so the
-- per-guest filtering gets tested.
INSERT OR IGNORE INTO guest_events (guest_slug, event_slug) VALUES
  ('debbie_kwan', 'welcome_party'), ('debbie_kwan', 'ceremony'),
  ('debbie_kwan', 'reception'), ('debbie_kwan', 'goodbye_brunch'),
  ('devin_fisher', 'welcome_party'), ('devin_fisher', 'ceremony'),
  ('devin_fisher', 'reception'), ('devin_fisher', 'goodbye_brunch'),
  ('emily_kwan', 'welcome_party'), ('emily_kwan', 'ceremony'),
  ('emily_kwan', 'reception'), ('emily_kwan', 'goodbye_brunch'),
  ('arden_chew', 'welcome_party'), ('arden_chew', 'ceremony'),
  ('arden_chew', 'reception'), ('arden_chew', 'goodbye_brunch'),
  ('bernice_kwan', 'ceremony'), ('bernice_kwan', 'reception');

-- A two-person party with answers, so the Admin page's party, RSVP, mobile and dinner columns
-- have something to show: Nora said yes to everything (and answered for Theo, who skips brunch).
INSERT OR IGNORE INTO guests
  (slug, first, last, nickname, is_admin, party_id, created_at, updated_at)
VALUES
  ('nora_bell', 'Nora', 'Bell', NULL, 0, 'party_local_bell', '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('theo_bell', 'Theo', 'Bell', NULL, 0, 'party_local_bell', '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z');

INSERT OR IGNORE INTO guest_events (guest_slug, event_slug) VALUES
  ('nora_bell', 'welcome_party'), ('nora_bell', 'ceremony'),
  ('nora_bell', 'reception'), ('nora_bell', 'goodbye_brunch'),
  ('theo_bell', 'welcome_party'), ('theo_bell', 'ceremony'),
  ('theo_bell', 'reception'), ('theo_bell', 'goodbye_brunch');

INSERT OR IGNORE INTO guest_rsvps (guest_slug, phone, meal, dietary, updated_at, updated_by) VALUES
  ('nora_bell', '+14015550123', 'veggie', 'Local test note: no shellfish', '2026-12-11T00:00:00.000Z', 'nora_bell'),
  ('theo_bell', '+14015550124', 'steak', NULL, '2026-12-11T00:00:00.000Z', 'nora_bell');

INSERT OR IGNORE INTO event_rsvps (guest_slug, event_slug, attending, updated_at, updated_by) VALUES
  ('nora_bell', 'welcome_party', 1, '2026-12-11T00:00:00.000Z', 'nora_bell'),
  ('nora_bell', 'ceremony', 1, '2026-12-11T00:00:00.000Z', 'nora_bell'),
  ('nora_bell', 'reception', 1, '2026-12-11T00:00:00.000Z', 'nora_bell'),
  ('nora_bell', 'goodbye_brunch', 1, '2026-12-11T00:00:00.000Z', 'nora_bell'),
  ('theo_bell', 'welcome_party', 1, '2026-12-11T00:00:00.000Z', 'nora_bell'),
  ('theo_bell', 'ceremony', 1, '2026-12-11T00:00:00.000Z', 'nora_bell'),
  ('theo_bell', 'reception', 1, '2026-12-11T00:00:00.000Z', 'nora_bell'),
  ('theo_bell', 'goodbye_brunch', 0, '2026-12-11T00:00:00.000Z', 'nora_bell');

-- Enough extra guests for the Admin page's guest table to run to three pages (10 a page), some
-- in families so parties show. Invited to the ceremony and reception; no answers yet.
INSERT OR IGNORE INTO guests
  (slug, first, last, nickname, is_admin, party_id, created_at, updated_at)
VALUES
  ('ada_moreau', 'Ada', 'Moreau', NULL, 0, 'party_local_moreau', '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('ben_moreau', 'Ben', 'Moreau', NULL, 0, 'party_local_moreau', '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('cleo_ashford', 'Cleo', 'Ashford', NULL, 0, NULL, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('dev_patel', 'Dev', 'Patel', NULL, 0, 'party_local_patel', '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('elise_patel', 'Elise', 'Patel', NULL, 0, 'party_local_patel', '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('finn_okafor', 'Finn', 'Okafor', NULL, 0, NULL, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('gwen_larkin', 'Gwen', 'Larkin', NULL, 0, 'party_local_larkin', '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('hugo_larkin', 'Hugo', 'Larkin', NULL, 0, 'party_local_larkin', '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('iris_larkin', 'Iris', 'Larkin', NULL, 0, 'party_local_larkin', '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('jonah_reyes', 'Jonah', 'Reyes', NULL, 0, NULL, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('kira_tanaka', 'Kira', 'Tanaka', NULL, 0, 'party_local_tanaka', '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('leo_tanaka', 'Leo', 'Tanaka', NULL, 0, 'party_local_tanaka', '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('mae_whitlock', 'Mae', 'Whitlock', NULL, 0, NULL, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('nico_alvarez', 'Nico', 'Alvarez', NULL, 0, NULL, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('olive_hayes', 'Olive', 'Hayes', NULL, 0, 'party_local_hayes', '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('paul_hayes', 'Paul', 'Hayes', NULL, 0, 'party_local_hayes', '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('quinn_doyle', 'Quinn', 'Doyle', NULL, 0, NULL, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('rosa_ibsen', 'Rosa', 'Ibsen', NULL, 0, 'party_local_ibsen', '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('sam_ibsen', 'Sam', 'Ibsen', NULL, 0, 'party_local_ibsen', '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('tess_vaughn', 'Tess', 'Vaughn', NULL, 0, NULL, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('uma_shah', 'Uma', 'Shah', NULL, 0, 'party_local_shah', '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('vic_shah', 'Vic', 'Shah', NULL, 0, 'party_local_shah', '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('wren_calloway', 'Wren', 'Calloway', NULL, 0, NULL, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('xavi_ortega', 'Xavi', 'Ortega', NULL, 0, NULL, '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('yara_nolan', 'Yara', 'Nolan', NULL, 0, 'party_local_nolan', '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'),
  ('zane_nolan', 'Zane', 'Nolan', NULL, 0, 'party_local_nolan', '2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z');

INSERT OR IGNORE INTO guest_events (guest_slug, event_slug) VALUES
  ('ada_moreau', 'ceremony'), ('ada_moreau', 'reception'),
  ('ben_moreau', 'ceremony'), ('ben_moreau', 'reception'),
  ('cleo_ashford', 'ceremony'), ('cleo_ashford', 'reception'),
  ('dev_patel', 'ceremony'), ('dev_patel', 'reception'),
  ('elise_patel', 'ceremony'), ('elise_patel', 'reception'),
  ('finn_okafor', 'ceremony'), ('finn_okafor', 'reception'),
  ('gwen_larkin', 'ceremony'), ('gwen_larkin', 'reception'),
  ('hugo_larkin', 'ceremony'), ('hugo_larkin', 'reception'),
  ('iris_larkin', 'ceremony'), ('iris_larkin', 'reception'),
  ('jonah_reyes', 'ceremony'), ('jonah_reyes', 'reception'),
  ('kira_tanaka', 'ceremony'), ('kira_tanaka', 'reception'),
  ('leo_tanaka', 'ceremony'), ('leo_tanaka', 'reception'),
  ('mae_whitlock', 'ceremony'), ('mae_whitlock', 'reception'),
  ('nico_alvarez', 'ceremony'), ('nico_alvarez', 'reception'),
  ('olive_hayes', 'ceremony'), ('olive_hayes', 'reception'),
  ('paul_hayes', 'ceremony'), ('paul_hayes', 'reception'),
  ('quinn_doyle', 'ceremony'), ('quinn_doyle', 'reception'),
  ('rosa_ibsen', 'ceremony'), ('rosa_ibsen', 'reception'),
  ('sam_ibsen', 'ceremony'), ('sam_ibsen', 'reception'),
  ('tess_vaughn', 'ceremony'), ('tess_vaughn', 'reception'),
  ('uma_shah', 'ceremony'), ('uma_shah', 'reception'),
  ('vic_shah', 'ceremony'), ('vic_shah', 'reception'),
  ('wren_calloway', 'ceremony'), ('wren_calloway', 'reception'),
  ('xavi_ortega', 'ceremony'), ('xavi_ortega', 'reception'),
  ('yara_nolan', 'ceremony'), ('yara_nolan', 'reception'),
  ('zane_nolan', 'ceremony'), ('zane_nolan', 'reception');

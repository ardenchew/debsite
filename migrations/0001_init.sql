-- The debsite schema: guests, events, who's invited to what, RSVPs, and site settings. Same shape
-- as the wed site's database, minus its per-guest passwords, welcome letters and polaroids.
--
-- Every guest signs in with one shared password (the `guest_password` setting, which admins set
-- from the admin page). Admins sign in with the admin password, a Worker secret (ADMIN_PASSWORD).
--
-- No guests or events are seeded here, since this file runs against the real database too. Local
-- test data is in seed/local.sql, which `npm run api:dev` loads into the local database only.

CREATE TABLE guests (
  slug       TEXT PRIMARY KEY,                    -- stable id; RSVP rows key on it, never changes
  first      TEXT NOT NULL,
  last       TEXT NOT NULL,
  nickname   TEXT,
  is_admin   INTEGER NOT NULL DEFAULT 0 CHECK (is_admin IN (0, 1)),  -- may sign in with the admin password
  party_id   TEXT,                                -- guests sharing a party_id can RSVP for each other
  created_at TEXT NOT NULL,                       -- ISO 8601
  updated_at TEXT NOT NULL
);

CREATE INDEX guests_party ON guests (party_id);

CREATE TABLE events (
  slug        TEXT PRIMARY KEY,   -- stable id; invitations and RSVPs key on it, never changes
  name        TEXT NOT NULL,
  start_time  TEXT NOT NULL,      -- ISO 8601 UTC (`toISOString()`), e.g. 2027-05-14T00:00:00.000Z
  end_time    TEXT,               -- same format; null = no end time given
  location    TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  attire      TEXT,
  image       TEXT,               -- Cloudinary public id, e.g. debsite/schedule/ceremony
  map_link    TEXT,               -- http(s) URL
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);

CREATE INDEX events_start ON events (start_time);

-- Invitations: which guests are invited to which events.
CREATE TABLE guest_events (
  guest_slug TEXT NOT NULL REFERENCES guests (slug) ON DELETE CASCADE,
  event_slug TEXT NOT NULL REFERENCES events (slug) ON DELETE CASCADE,
  PRIMARY KEY (guest_slug, event_slug)
);

CREATE INDEX guest_events_event ON guest_events (event_slug);

-- One row per guest who has RSVP'd (or been RSVP'd for).
CREATE TABLE guest_rsvps (
  guest_slug TEXT PRIMARY KEY,
  phone      TEXT,           -- required by the API whenever the guest is attending anything
  dietary    TEXT,           -- free text, optional; only asked of guests who are attending
  updated_at TEXT NOT NULL,
  updated_by TEXT NOT NULL   -- slug of the guest who saved it (may be another party member)
);

-- One row per guest per answered event.
CREATE TABLE event_rsvps (
  guest_slug TEXT    NOT NULL,
  event_slug TEXT    NOT NULL REFERENCES events (slug) ON DELETE CASCADE,
  attending  INTEGER NOT NULL CHECK (attending IN (0, 1)),
  updated_at TEXT    NOT NULL,
  updated_by TEXT    NOT NULL,
  PRIMARY KEY (guest_slug, event_slug)
);

CREATE INDEX event_rsvps_event ON event_rsvps (event_slug);

-- Site-wide settings, one row per key. Known keys:
--   guest_password  the password every guest signs in with (plain text, so admins can read it back
--                   to guests). Until an admin sets it, only admins can sign in.
CREATE TABLE settings (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  updated_by TEXT NOT NULL   -- slug of the admin who changed it
);

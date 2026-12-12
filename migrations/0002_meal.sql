-- Guests choose a main course for dinner when they RSVP (steak, salmon or vegetarian; see
-- src/rsvp/menu.ts), in place of free-text dietary restrictions. `dietary` stays, unused, so any
-- answers already saved are kept.
ALTER TABLE guest_rsvps ADD COLUMN meal TEXT; -- 'steak' | 'salmon' | 'veggie', or NULL

-- The dinner menu (each main's name and description, and which event the dinner is) is stored as
-- JSON in the `settings` row `dinner_menu`, written from the Admin page. Until then the site uses
-- DEFAULT_MENU.

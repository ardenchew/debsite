-- A guest's own password (plain text, so admins can read it back to them), set on the Admin page.
-- NULL = they sign in with the shared guest password. When set, only this password works for them.
ALTER TABLE guests ADD COLUMN password TEXT;

import { validatePassword } from '../src/guests/shared';
import { HttpError } from './http';

/** The password every guest signs in with. Admins can read it back to guests. */
const GUEST_PASSWORD = 'guest_password';
/** The password admins sign in with. Never sent back by the API. */
const ADMIN_PASSWORD = 'admin_password';

async function getSetting(db: D1Database, key: string): Promise<string | null> {
  const row = await db.prepare('SELECT value FROM settings WHERE key = ?').bind(key).first<{ value: string }>();
  return row?.value ?? null;
}

async function putSetting(db: D1Database, key: string, value: string, by: string): Promise<void> {
  await db
    .prepare(
      `INSERT INTO settings (key, value, updated_at, updated_by) VALUES (?, ?, ?, ?)
       ON CONFLICT (key) DO UPDATE SET
         value = excluded.value, updated_at = excluded.updated_at, updated_by = excluded.updated_by`,
    )
    .bind(key, value, new Date().toISOString(), by)
    .run();
}

/** The shared guest password, or null until an admin sets one. */
export const getGuestPassword = (db: D1Database) => getSetting(db, GUEST_PASSWORD);

/** The admin password, or null until it's set (then nobody can sign in as an admin). */
export const getAdminPassword = (db: D1Database) => getSetting(db, ADMIN_PASSWORD);

/**
 * Checks a new password and that it differs from the other one: if the two matched, any guest
 * could sign in as an admin.
 */
async function checkNewPassword(db: D1Database, input: unknown, otherKey: string): Promise<string> {
  const result = validatePassword(input);
  if ('error' in result) throw new HttpError(400, result.error);
  if ((await getSetting(db, otherKey)) === result.value) {
    throw new HttpError(400, 'The guest password and the admin password must be different.');
  }
  return result.value;
}

/** Sets the shared guest password. Guests signed in with the old one are signed out. */
export async function setGuestPassword(db: D1Database, input: unknown, by: string): Promise<string> {
  const password = await checkNewPassword(db, input, ADMIN_PASSWORD);
  await putSetting(db, GUEST_PASSWORD, password, by);
  return password;
}

/** Sets the admin password. Admins signed in with the old one are signed out. */
export async function setAdminPassword(db: D1Database, input: unknown, by: string): Promise<void> {
  const password = await checkNewPassword(db, input, GUEST_PASSWORD);
  await putSetting(db, ADMIN_PASSWORD, password, by);
}

import { validateGuestPassword } from '../src/guests/shared';
import { HttpError } from './http';

const GUEST_PASSWORD = 'guest_password';

/** The shared guest password, or null until an admin sets one. */
export async function getGuestPassword(db: D1Database): Promise<string | null> {
  const row = await db
    .prepare('SELECT value FROM settings WHERE key = ?')
    .bind(GUEST_PASSWORD)
    .first<{ value: string }>();
  return row?.value ?? null;
}

/** Sets the shared guest password. Guests signed in with the old one are signed out. */
export async function setGuestPassword(db: D1Database, input: unknown, by: string): Promise<string> {
  const result = validateGuestPassword(input);
  if ('error' in result) throw new HttpError(400, result.error);
  await db
    .prepare(
      `INSERT INTO settings (key, value, updated_at, updated_by) VALUES (?, ?, ?, ?)
       ON CONFLICT (key) DO UPDATE SET
         value = excluded.value, updated_at = excluded.updated_at, updated_by = excluded.updated_by`,
    )
    .bind(GUEST_PASSWORD, result.value, new Date().toISOString(), by)
    .run();
  return result.value;
}

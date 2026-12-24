import { foldPassword, validatePassword } from '../src/guests/shared';
import { parseMenu, validateMenu, type DinnerMenu } from '../src/rsvp/menu';
import { DEFAULT_GIFTS, validateGifts, type GiftsInfo } from '../src/gifts/shared';
import { DEFAULT_CUSTOM_PALETTE, validatePalette, type Palette } from '../src/themes/shared';
import { DEFAULT_WELCOME, validateWelcome, type WelcomeLetter } from '../src/welcome/shared';
import { HttpError, placeholders } from './http';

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

/**
 * Rejects a guest's own password that matches the admin password (give or take capitals): sign-in
 * asks for any name, so that guest could pick an admin's and sign in as them.
 */
export async function checkOwnPassword(db: D1Database, password: string): Promise<void> {
  const admin = await getAdminPassword(db);
  if (admin !== null && foldPassword(admin) === foldPassword(password)) {
    throw new HttpError(400, 'A guest’s own password and the admin password must differ by more than capitals.');
  }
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
  const { results } = await db
    .prepare('SELECT password FROM guests WHERE password IS NOT NULL')
    .all<{ password: string }>();
  if (results.some((row) => foldPassword(row.password) === foldPassword(password))) {
    throw new HttpError(400, 'A guest already has that as their own password. Choose a different one.');
  }
  await putSetting(db, ADMIN_PASSWORD, password, by);
}

/** The welcome letter's settings keys, one per field. */
const WELCOME_KEYS = {
  body: 'welcome_body',
  closing: 'welcome_closing',
  signature: 'welcome_signature',
} as const satisfies Record<keyof WelcomeLetter, string>;

/** The welcome letter under the hero; each field falls back to the placeholder until it is saved. */
export async function getWelcome(db: D1Database): Promise<WelcomeLetter> {
  const { results } = await db
    .prepare('SELECT key, value FROM settings WHERE key IN (?, ?, ?)')
    .bind(WELCOME_KEYS.body, WELCOME_KEYS.closing, WELCOME_KEYS.signature)
    .all<{ key: string; value: string }>();
  const saved = new Map(results.map((row) => [row.key, row.value]));
  return {
    body: saved.get(WELCOME_KEYS.body) ?? DEFAULT_WELCOME.body,
    closing: saved.get(WELCOME_KEYS.closing) ?? DEFAULT_WELCOME.closing,
    signature: saved.get(WELCOME_KEYS.signature) ?? DEFAULT_WELCOME.signature,
  };
}

/** Saves the welcome letter (all three fields together). */
export async function setWelcome(db: D1Database, input: unknown, by: string): Promise<WelcomeLetter> {
  const result = validateWelcome(input);
  if ('error' in result) throw new HttpError(400, result.error);
  const letter = result.value;
  for (const field of Object.keys(WELCOME_KEYS) as (keyof WelcomeLetter)[]) {
    await putSetting(db, WELCOME_KEYS[field], letter[field], by);
  }
  return letter;
}

/** The Gifts section's settings keys, one per field. */
const GIFTS_KEYS = {
  note: 'gifts_note',
  registryUrl: 'gifts_registry_url',
  registryLabel: 'gifts_registry_label',
} as const satisfies Record<keyof GiftsInfo, string>;

/** The Gifts section's note and registry button; each field falls back to its default until saved. */
export async function getGifts(db: D1Database): Promise<GiftsInfo> {
  const { results } = await db
    .prepare('SELECT key, value FROM settings WHERE key IN (?, ?, ?)')
    .bind(GIFTS_KEYS.note, GIFTS_KEYS.registryUrl, GIFTS_KEYS.registryLabel)
    .all<{ key: string; value: string }>();
  const saved = new Map(results.map((row) => [row.key, row.value]));
  return {
    note: saved.get(GIFTS_KEYS.note) ?? DEFAULT_GIFTS.note,
    registryUrl: saved.get(GIFTS_KEYS.registryUrl) ?? DEFAULT_GIFTS.registryUrl,
    registryLabel: saved.get(GIFTS_KEYS.registryLabel) ?? DEFAULT_GIFTS.registryLabel,
  };
}

/** Saves the Gifts section (all three fields together). */
export async function setGifts(db: D1Database, input: unknown, by: string): Promise<GiftsInfo> {
  const result = validateGifts(input);
  if ('error' in result) throw new HttpError(400, result.error);
  const gifts = result.value;
  for (const field of Object.keys(GIFTS_KEYS) as (keyof GiftsInfo)[]) {
    await putSetting(db, GIFTS_KEYS[field], gifts[field], by);
  }
  return gifts;
}

/** The Admin page's custom theme palette (one JSON value), shown on its Themes tab only. */
const CUSTOM_PALETTE = 'theme_custom';

/** The custom palette, or a copy of the current theme until an admin saves one. */
export async function getCustomPalette(db: D1Database): Promise<Palette> {
  const saved = await getSetting(db, CUSTOM_PALETTE);
  if (!saved) return DEFAULT_CUSTOM_PALETTE;
  try {
    const result = validatePalette(JSON.parse(saved));
    return 'error' in result ? DEFAULT_CUSTOM_PALETTE : result.value;
  } catch {
    return DEFAULT_CUSTOM_PALETTE;
  }
}

/** Saves the custom palette. It is only ever displayed on the Admin page, never applied. */
export async function setCustomPalette(db: D1Database, input: unknown, by: string): Promise<Palette> {
  const result = validatePalette(input);
  if ('error' in result) throw new HttpError(400, result.error);
  await putSetting(db, CUSTOM_PALETTE, JSON.stringify(result.value), by);
  return result.value;
}

/** The dinner menu's settings key: JSON, see src/rsvp/menu.ts. */
const MENU_KEY = 'dinner_menu';

/** The dinner menu guests choose a main from (the default until an admin saves one). */
export async function getMenu(db: D1Database): Promise<DinnerMenu> {
  return parseMenu(await getSetting(db, MENU_KEY));
}

/**
 * Saves the dinner menu. `eventSlugs` are the events that exist, one of which may be the dinner.
 * Guests who chose a dish that's no longer on the menu have their choice cleared, so the RSVP card
 * asks them to choose again and the Admin page shows them as needing a choice.
 */
export async function setMenu(db: D1Database, input: unknown, eventSlugs: Set<string>, by: string): Promise<DinnerMenu> {
  const result = validateMenu(input, eventSlugs);
  if ('error' in result) throw new HttpError(400, result.error);
  const ids = result.value.dishes.map((dish) => dish.id);
  await putSetting(db, MENU_KEY, JSON.stringify(result.value), by);
  await db
    .prepare(`UPDATE guest_rsvps SET meal = NULL WHERE meal IS NOT NULL AND meal NOT IN (${placeholders(ids.length)})`)
    .bind(...ids)
    .run();
  return result.value;
}

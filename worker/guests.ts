import type { GuestName, GuestProfile } from '../src/guests/shared';
import { displayName } from '../src/guests/shared';
import { matchGuests, MATCH_QUERY_MAX } from '../src/guests/match';
import { HttpError, placeholders } from './http';

export interface GuestRow {
  slug: string;
  first: string;
  last: string;
  nickname: string | null;
  password: string;
  is_admin: number;
  party_id: string | null;
  created_at: string;
  updated_at: string;
}

/** A guest row plus their invitations (in schedule order). */
export interface GuestRecord {
  row: GuestRow;
  events: string[];
}

interface GuestEventRow {
  guest_slug: string;
  event_slug: string;
}

/** Loads the given guests (or everyone, when `slugs` is omitted), ordered by last then first name. */
export async function loadGuests(db: D1Database, slugs?: string[]): Promise<GuestRecord[]> {
  if (slugs && slugs.length === 0) return [];
  const binds = slugs ?? [];
  const [guests, events] = await db.batch<GuestRow | GuestEventRow>([
    db
      .prepare(
        `SELECT * FROM guests ${slugs ? `WHERE slug IN (${placeholders(slugs.length)})` : ''}
         ORDER BY last COLLATE NOCASE, first COLLATE NOCASE`,
      )
      .bind(...binds),
    // Joined to events for schedule order (and so an invitation always names a real event).
    db
      .prepare(
        `SELECT ge.guest_slug, ge.event_slug FROM guest_events ge
         JOIN events e ON e.slug = ge.event_slug
         ${slugs ? `WHERE ge.guest_slug IN (${placeholders(slugs.length)})` : ''}
         ORDER BY e.start_time, e.slug`,
      )
      .bind(...binds),
  ]);

  const eventsBySlug = new Map<string, string[]>();
  for (const row of events.results as GuestEventRow[]) {
    eventsBySlug.set(row.guest_slug, [...(eventsBySlug.get(row.guest_slug) ?? []), row.event_slug]);
  }

  return (guests.results as GuestRow[]).map((row) => ({
    row,
    events: eventsBySlug.get(row.slug) ?? [],
  }));
}

export async function loadGuest(db: D1Database, slug: string): Promise<GuestRecord | null> {
  const [guest] = await loadGuests(db, [slug]);
  return guest ?? null;
}

export function toProfile({ row, events }: GuestRecord): GuestProfile {
  return {
    slug: row.slug,
    first: row.first,
    last: row.last,
    nickname: row.nickname ?? undefined,
    events,
    isAdmin: row.is_admin === 1,
  };
}

/**
 * The guests a typed sign-in name could mean (`POST /guests/lookup`). Public, so it only answers
 * specific names — see src/guests/match.ts — and returns names and slugs, nothing else.
 */
export async function lookupGuests(db: D1Database, body: unknown): Promise<GuestName[]> {
  const name = (body as { name?: unknown } | null)?.name;
  if (typeof name !== 'string' || name.length > MATCH_QUERY_MAX) throw new HttpError(400, 'Please enter your name.');
  const { results } = await db
    .prepare('SELECT slug, first, last, nickname FROM guests')
    .all<Pick<GuestRow, 'slug' | 'first' | 'last' | 'nickname'>>();
  return matchGuests(name, results).map((row) => ({ slug: row.slug, name: displayName(row) }));
}

/** The guest named by `Authorization: Basic base64(slug:password)`, or a 401. */
export async function authenticate(request: Request, db: D1Database): Promise<GuestRecord> {
  const signInAgain = new HttpError(401, 'Please sign in again.');
  const match = /^Basic\s+(.+)$/i.exec(request.headers.get('Authorization') ?? '');
  if (!match) throw signInAgain;

  let decoded: string;
  try {
    decoded = new TextDecoder().decode(Uint8Array.from(atob(match[1]), (c) => c.charCodeAt(0)));
  } catch {
    throw signInAgain;
  }
  const separator = decoded.indexOf(':');
  if (separator < 1) throw signInAgain;

  const guest = await loadGuest(db, decoded.slice(0, separator));
  // Same message for an unknown guest and a wrong password; the sign-in page words it for people.
  if (!guest || guest.row.password !== decoded.slice(separator + 1)) throw signInAgain;
  return guest;
}

/** The guest first, then everyone else sharing their party, by name. */
export async function partyMembers(db: D1Database, guest: GuestRow): Promise<string[]> {
  if (!guest.party_id) return [guest.slug];
  const { results } = await db
    .prepare(
      `SELECT slug FROM guests WHERE party_id = ? AND slug != ?
       ORDER BY first COLLATE NOCASE, last COLLATE NOCASE`,
    )
    .bind(guest.party_id, guest.slug)
    .all<{ slug: string }>();
  return [guest.slug, ...results.map((row) => row.slug)];
}

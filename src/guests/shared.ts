/**
 * Guest types and rules shared by the site and the API Worker. Keep this file free of browser-
 * and Worker-only APIs: both bundles import it.
 */
import type { PartyMemberRsvp } from '../rsvp/shared';

/** What a signed-in guest gets about themselves (`GET /me`). Never includes passwords. */
export interface GuestProfile {
  slug: string;
  first: string;
  last: string;
  nickname?: string;
  /** Invited event slugs, in schedule order. */
  events: string[];
  /** Signed in with the admin password (an admin who used the guest password is a guest). */
  isAdmin: boolean;
}

/** A guest the sign-in lookup (`POST /guests/lookup`) matched: slug and display name only. */
export interface GuestName {
  slug: string;
  name: string;
}

/** A guest as the admin page sees them: profile, party and RSVP. `isAdmin` is their role here. */
export interface AdminGuest extends GuestProfile {
  /** Guests sharing a party id can RSVP for each other; null = on their own. */
  partyId: string | null;
  /** Their own password, in place of the shared guest password; null = they use the shared one. */
  password: string | null;
  rsvp: Pick<PartyMemberRsvp, 'phone' | 'meal' | 'dietary' | 'responses' | 'updatedAt' | 'updatedBy'>;
  createdAt: string;
  updatedAt: string;
}

/** Body of `POST /admin/guests` and `PUT /admin/guests/:slug`. */
export interface GuestInput {
  first: string;
  last: string;
  nickname: string;
  events: string[];
  /**
   * Everyone else in this guest's party (any of them can RSVP for the others). The party becomes
   * exactly this guest plus these people: anyone left out leaves it, and anyone added moves over
   * from whatever party they were in. Empty = on their own.
   */
  partyMembers: string[];
  /**
   * Their own password, in place of the shared guest password. Empty = use the shared one; left out
   * = keep whatever they have. Admins can't have one.
   */
  password?: string;
}

export const GUEST_LIMITS = {
  name: 60,
  nickname: 60,
  partyMembers: 30,
} as const;

export function displayName(guest: Pick<GuestProfile, 'first' | 'last'>): string {
  return `${guest.first} ${guest.last}`;
}

/** `Mary-Jane  O'Neil` → `mary_jane_oneil`. Callers add a numeric suffix if it's taken. */
export function slugForName(first: string, last: string): string {
  const slug = `${first} ${last}`
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return slug || 'guest';
}

/**
 * Checks and tidies admin form input. Returns the cleaned input, or an error message naming the
 * first problem. The API runs this too, so the page and server always agree. `eventSlugs` is
 * every event that exists (the API reads it from the database, the page from the admin list).
 */
export function validateGuestInput(
  input: GuestInput,
  eventSlugs: ReadonlySet<string>,
): { value: GuestInput } | { error: string } {
  const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');
  const first = text(input?.first);
  const last = text(input?.last);
  const L = GUEST_LIMITS;

  if (!first || !last) return { error: 'First and last name are required.' };
  if (first.length > L.name || last.length > L.name) return { error: `Names must be under ${L.name} characters.` };

  const nickname = text(input.nickname);
  if (nickname.length > L.nickname) return { error: `Nickname must be under ${L.nickname} characters.` };

  if (!Array.isArray(input.events)) return { error: 'Invalid events.' };
  const events = [...new Set(input.events)];
  if (events.some((slug) => typeof slug !== 'string' || !eventSlugs.has(slug))) {
    return { error: 'One of the chosen events no longer exists. Reload and try again.' };
  }

  if (!Array.isArray(input.partyMembers)) return { error: 'Invalid party.' };
  const partyMembers = [...new Set(input.partyMembers)];
  if (partyMembers.some((slug) => typeof slug !== 'string' || !slug)) return { error: 'Invalid party.' };
  if (partyMembers.length > L.partyMembers) return { error: `Up to ${L.partyMembers} people per party.` };

  let password: string | undefined;
  if (input.password !== undefined) {
    password = text(input.password);
    if (password) {
      const checked = validatePassword(password);
      if ('error' in checked) return checked;
      password = checked.value;
    }
  }

  return {
    value: {
      first,
      last,
      nickname,
      events,
      partyMembers,
      password,
    },
  };
}

export const PASSWORD_LIMITS = { min: 4, max: 100 } as const;

/** The form a guest password is compared in: capitals don't matter (phones like to add them). */
export const foldPassword = (password: string) => password.toLowerCase();

/** Checks a new guest or admin password; returns it trimmed, or an error message. */
export function validatePassword(input: unknown): { value: string } | { error: string } {
  const password = typeof input === 'string' ? input.trim() : '';
  const L = PASSWORD_LIMITS;
  if (password.length < L.min) return { error: `The password must be at least ${L.min} characters.` };
  if (password.length > L.max) return { error: `The password must be under ${L.max} characters.` };
  if (password.includes(':')) return { error: 'The password can’t contain a colon.' };
  return { value: password };
}

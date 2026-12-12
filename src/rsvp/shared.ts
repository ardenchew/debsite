/**
 * RSVP types and rules shared by the site and the API Worker (`worker/index.ts`).
 * Keep this file free of browser- and Worker-only APIs: both bundles import it.
 */
import type { ApiEvent } from '../events/shared';
import { MEAL_IDS, type DinnerMenu, type MealId } from './menu';

/** One party member as the API returns them: who they are, what they're invited to, what they said. */
export interface PartyMemberRsvp {
  slug: string;
  first: string;
  last: string;
  /** Invited event slugs, in schedule order. */
  events: string[];
  /** Stored phone number (E.164-ish, e.g. `+14155550123`), or null if never given. */
  phone: string | null;
  /** The main course they chose for dinner (see `./menu`), or null if not chosen. */
  meal: MealId | null;
  /** Event slug → attending. An event missing here has not been answered yet. */
  responses: Record<string, boolean>;
  updatedAt: string | null;
  /** Slug of whoever last saved this member's RSVP (themselves or a party member). */
  updatedBy: string | null;
}

export interface PartyRsvpResponse {
  /** The signed-in guest. */
  self: string;
  /** The signed-in guest first, then the rest of their party. */
  party: PartyMemberRsvp[];
  /** Every event anyone in the party is invited to, in schedule order. */
  events: ApiEvent[];
  /** The dinner's mains and which event it is, so the form can ask for a choice. */
  menu: DinnerMenu;
}

export interface GuestRsvpUpdate {
  slug: string;
  /** Required (here or already stored) whenever any response is `true`. */
  phone?: string;
  /**
   * Their main course. Required (here or already stored) whenever they are attending the dinner
   * (see `attendsDinner`). An empty string clears it; omit to leave it as is.
   */
  meal?: MealId | '';
  /** Only the events listed are changed; others keep their stored answer. */
  responses: Record<string, boolean>;
}

export interface RsvpUpdateRequest {
  guests: GuestRsvpUpdate[];
}

/**
 * - `yes`: attending every invited event
 * - `partial`: attending some events (the rest declined or not answered yet)
 * - `no`: declined every invited event
 * - `pending`: hasn't said yes to anything and still has unanswered events
 */
export type RsvpStatus = 'yes' | 'partial' | 'no' | 'pending';

export function rsvpStatus(member: Pick<PartyMemberRsvp, 'events' | 'responses'>): RsvpStatus {
  const answers = member.events.map((slug) => member.responses[slug]);
  const yes = answers.filter((a) => a === true).length;
  const no = answers.filter((a) => a === false).length;
  if (answers.length > 0 && yes === answers.length) return 'yes';
  if (yes > 0) return 'partial';
  if (answers.length > 0 && no === answers.length) return 'no';
  return 'pending';
}

/**
 * Normalises a phone number for storage, or returns null if it doesn't look like one.
 * 10 digits are treated as US/Canada (`+1`); anything else needs 11–15 digits, with or without `+`.
 */
export function normalizePhone(input: string): string | null {
  const trimmed = input.trim();
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length === 10 && !trimmed.startsWith('+')) return `+1${digits}`;
  if (digits.length >= 11 && digits.length <= 15) return `+${digits}`;
  return null;
}

/** `+14155550123` → `(415) 555-0123`; other countries are shown as stored. */
export function formatPhone(phone: string): string {
  const match = /^\+1(\d{3})(\d{3})(\d{4})$/.exec(phone);
  return match ? `(${match[1]}) ${match[2]}-${match[3]}` : phone;
}

/**
 * Body of `PUT /admin/rsvps/:slug`: an admin changing a guest's RSVP. Admins may leave out a
 * phone number or dinner choice that guests would have to give.
 */
export interface AdminRsvpInput {
  /** One answer for every event the guest is invited to; null leaves their answers as they are. */
  attending: boolean | null;
  /** Empty clears it. */
  phone: string;
  /** Empty clears it. */
  meal: MealId | '';
}

/** Checks an admin's RSVP edit; returns it tidied (phone normalised), or an error message. */
export function validateAdminRsvp(input: unknown): { value: AdminRsvpInput } | { error: string } {
  const raw = (input ?? {}) as Partial<Record<keyof AdminRsvpInput, unknown>>;
  const attending = raw.attending === true || raw.attending === false ? raw.attending : null;
  const phoneText = typeof raw.phone === 'string' ? raw.phone.trim() : '';
  const phone = phoneText ? normalizePhone(phoneText) : '';
  if (phone === null) return { error: 'That mobile number doesn’t look right.' };
  const meal = raw.meal === undefined || raw.meal === '' ? '' : raw.meal;
  if (meal !== '' && !(MEAL_IDS as readonly unknown[]).includes(meal)) return { error: 'Choose one of the dinner options.' };
  return { value: { attending, phone, meal: meal as MealId | '' } };
}

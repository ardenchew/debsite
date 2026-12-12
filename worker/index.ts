/**
 * The site's API — a Cloudflare Worker backed by the `debsite` D1 database.
 *
 *   POST   /guests/lookup       → the guests a typed name could mean, for sign-in (public)
 *   GET    /me                  → the signed-in guest's profile (also how sign-in checks a password)
 *   GET    /events              → details of the events the guest is invited to (no others)
 *   GET    /rsvp                → the guest's party, each member's invitations and answers, and
 *                                  the details of those events
 *   PUT    /rsvp                → save answers (plus phone and dinner choice) for that party
 *   GET    /welcome             → the welcome letter under the hero (the placeholder until saved)
 *   GET    /gifts               → the Gifts section's note and registry link (defaults until saved)
 *   GET    /menu                → the dinner menu guests choose a main from (default until saved)
 *   GET    /admin/guests        → every guest, with party and RSVP              (admins only)
 *   POST   /admin/guests        → add a guest                                   (admins only)
 *   PUT    /admin/guests/:slug  → edit a guest                                  (admins only)
 *   DELETE /admin/guests/:slug  → remove a guest and their RSVP                 (admins only)
 *   PUT    /admin/rsvps/:slug   → change a guest's RSVP (one answer for all events) (admins only)
 *   DELETE /admin/rsvps/:slug   → remove a guest's RSVP                        (admins only)
 *   GET    /admin/events        → every event, with who's invited and their answers (admins only)
 *   POST   /admin/events        → add an event                                  (admins only)
 *   PUT    /admin/events/:slug  → edit an event and who's invited               (admins only)
 *   DELETE /admin/events/:slug  → remove an event, its invitations and RSVPs    (admins only)
 *
 *   GET    /admin/guest-password → the shared guest password                    (admins only)
 *   PUT    /admin/guest-password → change it; every guest must sign in again   (admins only)
 *   PUT    /admin/admin-password → change the admin password; every admin must sign in again
 *                                  (admins only; it is never sent back)
 *   PUT    /admin/welcome       → save the welcome letter                      (admins only)
 *   PUT    /admin/gifts         → save the gifts note and registry link        (admins only)
 *   PUT    /admin/menu          → save the dinner menu and which event it is   (admins only)
 *   GET    /admin/theme-custom  → the Themes tab's custom palette              (admins only)
 *   PUT    /admin/theme-custom  → save it (shown on the Admin page only)       (admins only)
 *
 * Requests authenticate with HTTP Basic auth (`slug:password`): any guest with the shared guest
 * password, or a guest marked admin with the admin password. Both live in the `settings` table.
 * Events live in the `events` table; a guest only ever sees the ones they (or, in /rsvp, their
 * party) are invited to.
 */
import type { EventInput } from '../src/events/shared';
import type { GuestInput } from '../src/guests/shared';
import type { RsvpUpdateRequest } from '../src/rsvp/shared';
import { createGuest, deleteGuest, listAdminGuests, removeRsvp, requireAdmin, updateGuest, updateRsvp } from './admin';
import { createEvent, deleteEvent, eventSlugs, listAdminEvents, loadEvents, updateEvent } from './events';
import { authenticate, lookupGuests, toProfile } from './guests';
import { corsHeaders, errorResponse, HttpError, json, readJson, type Env } from './http';
import { loadParty, saveParty } from './rsvp';
import {
  getCustomPalette,
  getGifts,
  getGuestPassword,
  getMenu,
  getWelcome,
  setAdminPassword,
  setCustomPalette,
  setGifts,
  setGuestPassword,
  setMenu,
  setWelcome,
} from './settings';

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const cors = corsHeaders(request, env);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    try {
      const { pathname } = new URL(request.url);
      const { method } = request;
      const db = env.DB;
      const ok = (body: unknown, status = 200) => json(body, status, cors);

      if (pathname === '/guests/lookup' && method === 'POST') return ok(await lookupGuests(db, await readJson(request)));

      const self = await authenticate(request, env);

      if (pathname === '/me' && method === 'GET') return ok(toProfile(self, self.isAdmin));
      if (pathname === '/events' && method === 'GET') return ok(await loadEvents(db, self.events));
      if (pathname === '/welcome' && method === 'GET') return ok(await getWelcome(db));
      if (pathname === '/gifts' && method === 'GET') return ok(await getGifts(db));
      if (pathname === '/menu' && method === 'GET') return ok(await getMenu(db));

      if (pathname === '/rsvp') {
        if (method === 'GET') return ok(await loadParty(db, self));
        if (method === 'PUT') {
          await saveParty(db, self, await readJson<RsvpUpdateRequest>(request));
          return ok(await loadParty(db, self));
        }
      }

      if (pathname === '/admin/guests') {
        requireAdmin(self);
        if (method === 'GET') return ok(await listAdminGuests(db));
        if (method === 'POST') return ok(await createGuest(db, await readJson<GuestInput>(request)), 201);
      }

      const adminGuest = /^\/admin\/guests\/([a-z0-9_]+)$/.exec(pathname);
      if (adminGuest) {
        requireAdmin(self);
        const slug = adminGuest[1];
        if (method === 'PUT') return ok(await updateGuest(db, slug, await readJson<GuestInput>(request)));
        if (method === 'DELETE') {
          if (slug === self.row.slug) throw new HttpError(400, 'You can’t remove yourself.');
          await deleteGuest(db, slug);
          return ok({ deleted: slug });
        }
      }

      const adminRsvp = /^\/admin\/rsvps\/([a-z0-9_]+)$/.exec(pathname);
      if (adminRsvp) {
        requireAdmin(self);
        const slug = adminRsvp[1];
        if (method === 'PUT') return ok(await updateRsvp(db, slug, await readJson(request), self.row.slug));
        if (method === 'DELETE') {
          await removeRsvp(db, slug);
          return ok({ deleted: slug });
        }
      }

      if (pathname === '/admin/guest-password') {
        requireAdmin(self);
        if (method === 'GET') return ok({ password: await getGuestPassword(db) });
        if (method === 'PUT') {
          const body = await readJson<{ password?: unknown }>(request);
          return ok({ password: await setGuestPassword(db, body?.password, self.row.slug) });
        }
      }

      if (pathname === '/admin/admin-password' && method === 'PUT') {
        requireAdmin(self);
        const body = await readJson<{ password?: unknown }>(request);
        await setAdminPassword(db, body?.password, self.row.slug);
        return ok({ saved: true });
      }

      if (pathname === '/admin/welcome' && method === 'PUT') {
        requireAdmin(self);
        return ok(await setWelcome(db, await readJson(request), self.row.slug));
      }

      if (pathname === '/admin/gifts' && method === 'PUT') {
        requireAdmin(self);
        return ok(await setGifts(db, await readJson(request), self.row.slug));
      }

      if (pathname === '/admin/theme-custom') {
        requireAdmin(self);
        if (method === 'GET') return ok(await getCustomPalette(db));
        if (method === 'PUT') return ok(await setCustomPalette(db, await readJson(request), self.row.slug));
      }

      if (pathname === '/admin/menu' && method === 'PUT') {
        requireAdmin(self);
        return ok(await setMenu(db, await readJson(request), await eventSlugs(db), self.row.slug));
      }

      if (pathname === '/admin/events') {
        requireAdmin(self);
        if (method === 'GET') return ok(await listAdminEvents(db));
        if (method === 'POST') return ok(await createEvent(db, await readJson<EventInput>(request)), 201);
      }

      const adminEvent = /^\/admin\/events\/([a-z0-9_]+)$/.exec(pathname);
      if (adminEvent) {
        requireAdmin(self);
        const slug = adminEvent[1];
        if (method === 'PUT') return ok(await updateEvent(db, slug, await readJson<EventInput>(request)));
        if (method === 'DELETE') {
          await deleteEvent(db, slug);
          return ok({ deleted: slug });
        }
      }

      throw new HttpError(404, 'Not found');
    } catch (error) {
      return errorResponse(error, cors);
    }
  },
} satisfies ExportedHandler<Env>;

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router';
import { ApiError } from '../api/client';
import { fetchMenu } from '../api/menu';
import { fetchGuestPassword, saveAdminPassword, saveGuestPassword } from '../api/settings';
import { AdminEventDialog } from '../components/AdminEventDialog';
import { AdminGuestDialog } from '../components/AdminGuestDialog';
import { AdminMenu } from '../components/AdminMenu';
import { AdminPager } from '../components/AdminPager';
import { AdminGifts } from '../components/AdminGifts';
import { AdminThemes } from '../components/AdminThemes';
import { AdminWelcome } from '../components/AdminWelcome';
import { Layout } from '../components/Layout';
import { EVENT_TIME_ZONE } from '../config/events';
import type { AdminEvent, EventInput } from '../events/shared';
import { displayName, validatePassword, type AdminGuest, type GuestInput } from '../guests/shared';
import { useAdminEvents } from '../hooks/useAdminEvents';
import { useAdminGuests } from '../hooks/useAdminGuests';
import { useEvents } from '../hooks/useEvents';
import { useUser } from '../hooks/useUser';
import { statusLabel } from '../rsvp/labels';
import { DEFAULT_MENU, dishName, type DinnerMenu } from '../rsvp/menu';
import { formatPhone, rsvpStatus, type RsvpStatus } from '../rsvp/shared';
import { ADMIN_PAGE_SIZE } from '../utils/pages';
import { matchesSearch } from '../utils/search';

type AdminTab = 'site' | 'themes';

const ADMIN_TABS: { id: AdminTab; label: string }[] = [
  { id: 'site', label: 'Guests & site' },
  { id: 'themes', label: 'Themes' },
];

type Editing =
  | { kind: 'guest'; mode: 'add' }
  | { kind: 'guest'; mode: 'edit'; slug: string }
  | { kind: 'event'; mode: 'add' }
  | { kind: 'event'; mode: 'edit'; slug: string }
  | null;

const eventWhenFormatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: EVENT_TIME_ZONE,
});

const eventEndFormatter = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
  timeZone: EVENT_TIME_ZONE,
});

function eventWhen(event: AdminEvent): string {
  const start = eventWhenFormatter.format(new Date(event.start_time));
  return event.end_time ? `${start} – ${eventEndFormatter.format(new Date(event.end_time))}` : start;
}

function eventAnswers(event: AdminEvent): { yes: number; no: number } {
  const answers = Object.entries(event.responses)
    .filter(([slug]) => event.invited.includes(slug))
    .map(([, attending]) => attending);
  return { yes: answers.filter(Boolean).length, no: answers.filter((a) => !a).length };
}

function statusOf(guest: AdminGuest): RsvpStatus {
  return rsvpStatus({ events: guest.events, responses: guest.rsvp.responses });
}

/** The dinner menu, for the Dinner column and editor; null while loading. */
function useMenu() {
  const { user, password } = useUser();
  const [value, set] = useState<DinnerMenu | null>(null);
  const [error, setError] = useState<string | null>(null);
  const slug = user?.slug;
  useEffect(() => {
    if (!slug || !password) return;
    let cancelled = false;
    fetchMenu({ slug, password }).then(
      (menu) => !cancelled && set(menu),
      (err: unknown) => !cancelled && setError(err instanceof ApiError ? err.message : 'Couldn’t load the dinner menu.'),
    );
    return () => {
      cancelled = true;
    };
  }, [slug, password]);
  return { value, set, error };
}

function PlusIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M8 3v10M3 8h10" />
    </svg>
  );
}

/**
 * Guests, events, RSVPs and add / edit / remove, laid out like ardenchew/wed's admin page: a
 * guest table (party, RSVP, mobile, dinner) with search, an event table, and a dialog for each.
 * Below them, the welcome letter and the Gifts section on Home, then the shared guest password and
 * the admin password. Admin sessions only (see AdminRoute); the API checks too. A second tab,
 * Themes, shows the candidate color palettes for comparison (?tab=themes keeps it on a reload).
 */
export default function Admin() {
  const { guests, loading, error, reload, refresh: refreshGuests, create, update, remove, updateRsvp, removeRsvp } =
    useAdminGuests();
  const adminEvents = useAdminEvents();
  const { events, refresh: refreshEvents } = adminEvents;
  // The admin's own schedule, so it shows their edits without a page reload.
  const { reload: reloadMyEvents } = useEvents();
  const [editing, setEditing] = useState<Editing>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const tab: AdminTab = searchParams.get('tab') === 'themes' ? 'themes' : 'site';
  const showTab = (next: AdminTab) => setSearchParams(next === 'site' ? {} : { tab: next }, { replace: true });
  const [query, setQuery] = useState('');
  // Which guest page shows: a page number, or "wherever this guest is" right after adding them.
  const [pageAt, setPageAt] = useState<{ page: number } | { slug: string }>({ page: 0 });
  const menu = useMenu();
  const visibleGuests = useMemo(
    () => (guests ?? []).filter((guest) => matchesSearch(guest, query)),
    [guests, query],
  );
  const pageCount = Math.max(1, Math.ceil(visibleGuests.length / ADMIN_PAGE_SIZE));
  const anchored = 'slug' in pageAt ? visibleGuests.findIndex((guest) => guest.slug === pageAt.slug) : -1;
  // Clamped, so a delete on the last page (or a shorter list) never leaves an empty page showing.
  const guestPage = Math.min(
    pageCount - 1,
    'page' in pageAt ? pageAt.page : Math.floor(Math.max(0, anchored) / ADMIN_PAGE_SIZE),
  );
  const pageGuests = visibleGuests.slice(guestPage * ADMIN_PAGE_SIZE, (guestPage + 1) * ADMIN_PAGE_SIZE);
  const search = (next: string) => {
    setQuery(next);
    setPageAt({ page: 0 });
  };

  const summary = useMemo(() => {
    const counts = { yes: 0, partial: 0, no: 0, pending: 0 };
    for (const guest of guests ?? []) counts[statusOf(guest)] += 1;
    return counts;
  }, [guests]);

  const partyNames = (guest: AdminGuest) =>
    (guests ?? [])
      .filter((other) => guest.partyId && other.partyId === guest.partyId && other.slug !== guest.slug)
      .map(displayName)
      .join(', ');

  const editingGuest =
    editing?.kind === 'guest' && editing.mode === 'edit'
      ? (guests ?? []).find((guest) => guest.slug === editing.slug) ?? null
      : null;
  const editingEvent =
    editing?.kind === 'event' && editing.mode === 'edit'
      ? (events ?? []).find((event) => event.slug === editing.slug) ?? null
      : null;

  // A guest's invitations show on the events table and vice versa, so refresh the other list too.
  const afterGuestWrite = async <T,>(write: Promise<T>) => {
    const out = await write;
    await refreshEvents().catch(() => undefined);
    reloadMyEvents();
    return out;
  };
  const afterEventWrite = async <T,>(write: Promise<T>) => {
    const out = await write;
    await refreshGuests().catch(() => undefined);
    reloadMyEvents();
    return out;
  };
  const saveGuest = async (input: GuestInput) => {
    if (editingGuest) return afterGuestWrite(update(editingGuest.slug, input));
    const created = await afterGuestWrite(create(input));
    // Show the page the new guest landed on.
    setPageAt({ slug: created.slug });
    return created;
  };
  const saveEvent = (input: EventInput) =>
    afterEventWrite(editingEvent ? adminEvents.update(editingEvent.slug, input) : adminEvents.create(input));

  return (
    <Layout title="Admin" wide>
      <div className="admin-tabs" role="tablist" aria-label="Admin sections">
        {ADMIN_TABS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`admin-tab-${id}`}
            aria-selected={tab === id}
            aria-controls={`admin-panel-${id}`}
            className={tab === id ? 'admin-tabs__tab admin-tabs__tab--active' : 'admin-tabs__tab'}
            onClick={() => showTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'themes' && (
        <div role="tabpanel" id="admin-panel-themes" aria-labelledby="admin-tab-themes">
          <AdminThemes />
        </div>
      )}

      {tab === 'site' && (
        <div role="tabpanel" id="admin-panel-site" aria-labelledby="admin-tab-site">
          <section className="admin" aria-labelledby="admin-guests">
            <h2 id="admin-guests">Guests</h2>
            {guests && (
              <p className="admin__summary">
                {guests.length} guests · {summary.yes} accept · {summary.no} decline · {summary.pending} no response
                {summary.partial > 0 ? ` · ${summary.partial} mixed (older replies)` : ''}
              </p>
            )}

            <div className="admin__toolbar">
              <input
                type="search"
                className="admin-search"
                placeholder="Search guests"
                aria-label="Search guests by name"
                value={query}
                onChange={(e) => search(e.target.value)}
                disabled={!guests}
              />
              <button
                type="button"
                className="admin__add"
                onClick={() => setEditing({ kind: 'guest', mode: 'add' })}
                disabled={!guests || !events}
              >
                <PlusIcon /> Add guest
              </button>
            </div>

            {!guests && loading && <p className="admin__message">Loading guests…</p>}
            {error && (
              <div className="admin__message" role="alert">
                <p>{error.message}</p>
                <button type="button" onClick={reload}>
                  Try again
                </button>
              </div>
            )}

            {guests && (
              <div className="admin-table__scroll">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th scope="col">Guest</th>
                      <th scope="col">Party</th>
                      <th scope="col">RSVP</th>
                      <th scope="col">Mobile</th>
                      <th scope="col">Dinner</th>
                      <th scope="col">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageGuests.map((guest) => (
                      <tr key={guest.slug}>
                        <td data-label="Guest">
                          <span className="admin-table__name">{displayName(guest)}</span>
                          {guest.isAdmin && <span className="admin-table__tag">admin</span>}
                          <span className="admin-table__meta">
                            {guest.events.length === 0
                              ? 'No invitations'
                              : `${guest.events.length} event${guest.events.length === 1 ? '' : 's'}`}
                          </span>
                        </td>
                        <td data-label="Party">{partyNames(guest) || '—'}</td>
                        <td data-label="RSVP">
                          <span className={`admin-chip admin-chip--${statusOf(guest)}`}>
                            {statusLabel({ events: guest.events, responses: guest.rsvp.responses })}
                          </span>
                        </td>
                        <td data-label="Mobile">{guest.rsvp.phone ? formatPhone(guest.rsvp.phone) : '—'}</td>
                        <td data-label="Dinner">{dishName(menu.value ?? DEFAULT_MENU, guest.rsvp.meal) ?? '—'}</td>
                        <td className="admin-table__actions">
                          <button
                            type="button"
                            className="admin-link"
                            onClick={() => setEditing({ kind: 'guest', mode: 'edit', slug: guest.slug })}
                            disabled={!events}
                            aria-label={`Edit ${displayName(guest)}`}
                          >
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {guests && (
              <AdminPager
                label="Guest pages"
                page={guestPage}
                total={visibleGuests.length}
                onPage={(page) => {
                  setPageAt({ page });
                  // From the controls at the bottom, bring the new page's first rows back into view.
                  // Focus stays on the button that was pressed.
                  const heading = document.getElementById('admin-guests');
                  if (heading && heading.getBoundingClientRect().top < 0) heading.scrollIntoView();
                }}
              />
            )}

            {guests && guests.length > 0 && visibleGuests.length === 0 && (
              <p className="admin__message">
                No guests match “{query.trim()}”.{' '}
                <button type="button" className="admin-link" onClick={() => search('')}>
                  Clear search
                </button>
              </p>
            )}
          </section>

          <section className="admin" aria-labelledby="admin-events">
            <h2 id="admin-events">Events</h2>
            {events && (
              <p className="admin__summary">
                {events.length} event{events.length === 1 ? '' : 's'} · times in Newport time
              </p>
            )}
            <div className="admin__toolbar">
              <button
                type="button"
                className="admin__add"
                onClick={() => setEditing({ kind: 'event', mode: 'add' })}
                disabled={!events || !guests}
              >
                <PlusIcon /> Add event
              </button>
            </div>

            {!events && adminEvents.loading && <p className="admin__message">Loading events…</p>}
            {adminEvents.error && (
              <div className="admin__message" role="alert">
                <p>{adminEvents.error.message}</p>
                <button type="button" onClick={adminEvents.reload}>
                  Try again
                </button>
              </div>
            )}

            {events && events.length === 0 && <p className="admin__message">No events yet.</p>}
            {events && events.length > 0 && (
              <div className="admin-table__scroll">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th scope="col">Event</th>
                      <th scope="col">Location</th>
                      <th scope="col">Invited</th>
                      <th scope="col">RSVPs</th>
                      <th scope="col">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {events.map((event) => {
                      const { yes, no } = eventAnswers(event);
                      return (
                        <tr key={event.slug}>
                          <td data-label="Event">
                            <span className="admin-table__name">{event.name}</span>
                            <span className="admin-table__meta">{eventWhen(event)}</span>
                          </td>
                          <td data-label="Location">{event.location || '—'}</td>
                          <td data-label="Invited">{event.invited.length}</td>
                          <td data-label="RSVPs">
                            {yes} attending · {no} not · {event.invited.length - yes - no} no answer
                          </td>
                          <td className="admin-table__actions">
                            <button
                              type="button"
                              className="admin-link"
                              onClick={() => setEditing({ kind: 'event', mode: 'edit', slug: event.slug })}
                              disabled={!guests}
                              aria-label={`Edit ${event.name}`}
                            >
                              Edit
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {menu.value && <AdminMenu menu={menu.value} events={events} guests={guests} onSaved={menu.set} />}
          {menu.error && (
            <p className="admin__message" role="alert">
              {menu.error}
            </p>
          )}

          <AdminWelcome />

          <AdminGifts />

          <Passwords />
        </div>
      )}

      {guests && events && editing?.kind === 'guest' && (editing.mode === 'add' || editingGuest) && (
        <AdminGuestDialog
          key={editing.mode === 'edit' ? editing.slug : 'new'}
          guest={editingGuest}
          guests={guests}
          events={events}
          menu={menu.value ?? DEFAULT_MENU}
          onSave={saveGuest}
          onSaveRsvp={(input) => (editingGuest ? afterGuestWrite(updateRsvp(editingGuest.slug, input)) : Promise.resolve())}
          onRemoveRsvp={() => (editingGuest ? afterGuestWrite(removeRsvp(editingGuest.slug)) : Promise.resolve())}
          onDelete={() => (editingGuest ? afterGuestWrite(remove(editingGuest.slug)) : Promise.resolve())}
          onClose={() => setEditing(null)}
        />
      )}

      {guests && events && editing?.kind === 'event' && (editing.mode === 'add' || editingEvent) && (
        <AdminEventDialog
          key={editing.mode === 'edit' ? editing.slug : 'new-event'}
          event={editingEvent}
          guests={guests}
          onSave={saveEvent}
          onDelete={() =>
            editingEvent ? afterEventWrite(adminEvents.remove(editingEvent.slug)) : Promise.resolve()
          }
          onClose={() => setEditing(null)}
        />
      )}
    </Layout>
  );
}

/** The shared guest password and the admin password (the only way to change them besides SQL). */
function Passwords() {
  const { user, password, signIn } = useUser();
  const [guestPassword, setGuestPassword] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [draft, setDraft] = useState('');
  const [adminDraft, setAdminDraft] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [adminMessage, setAdminMessage] = useState<string | null>(null);

  const slug = user?.slug;
  useEffect(() => {
    if (!slug || !password) return;
    let cancelled = false;
    fetchGuestPassword({ slug, password }).then(
      (current) => {
        if (cancelled) return;
        setGuestPassword(current.password);
        setDraft(current.password ?? '');
        setLoaded(true);
      },
      (err: unknown) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : 'Couldn’t load the guest password.');
      },
    );
    return () => {
      cancelled = true;
    };
  }, [slug, password]);

  async function saveGuest(e: FormEvent) {
    e.preventDefault();
    if (!slug || !password) return;
    const checked = validatePassword(draft);
    if ('error' in checked) {
      setError(checked.error);
      return;
    }
    setError(null);
    try {
      const result = await saveGuestPassword({ slug, password }, checked.value);
      setGuestPassword(result.password);
      setMessage('Saved. Guests signed in with the old password will need to sign in again.');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t save the password.');
    }
  }

  async function saveAdmin(e: FormEvent) {
    e.preventDefault();
    if (!user || !password) return;
    const checked = validatePassword(adminDraft);
    if ('error' in checked) {
      setError(checked.error);
      return;
    }
    setError(null);
    try {
      await saveAdminPassword({ slug: user.slug, password }, checked.value);
      // This session was signed in with the old admin password; keep it signed in with the new one.
      signIn(user, checked.value);
      setAdminDraft('');
      setAdminMessage('Saved. Other admins will need to sign in again with the new password.');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t save the password.');
    }
  }

  return (
    <section className="admin admin-passwords" aria-labelledby="admin-passwords">
      <h2 id="admin-passwords">Passwords</h2>
      {error && (
        <p className="admin-form__error" role="alert">
          {error}
        </p>
      )}
      <div className="admin-passwords__grid">
        <form className="admin-passwords__form" onSubmit={saveGuest}>
          <h3 className="admin-form__heading">Guest password</h3>
          {loaded && guestPassword === null && (
            <p className="admin-form__note">Not set yet: only admins can sign in.</p>
          )}
          <label className="admin-field">
            <span>Guests without their own password sign in with</span>
            <input value={draft} onChange={(e) => setDraft(e.target.value)} autoComplete="off" spellCheck={false} />
          </label>
          <button type="submit" disabled={!loaded || draft.trim() === (guestPassword ?? '')}>
            Save
          </button>
          {message && (
            <p className="admin-form__note" role="status">
              {message}
            </p>
          )}
        </form>

        <form className="admin-passwords__form" onSubmit={saveAdmin}>
          <h3 className="admin-form__heading">Admin password</h3>
          <label className="admin-field">
            <span>New admin password</span>
            <input
              type="password"
              value={adminDraft}
              onChange={(e) => setAdminDraft(e.target.value)}
              autoComplete="new-password"
            />
          </label>
          <button type="submit" disabled={adminDraft.trim() === ''}>
            Save
          </button>
          {adminMessage && (
            <p className="admin-form__note" role="status">
              {adminMessage}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}

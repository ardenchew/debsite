import { useEffect, useState, type FormEvent } from 'react';
import { ApiError } from '../api/client';
import { fetchAdminEvents } from '../api/events';
import { fetchAdminGuests } from '../api/guests';
import { fetchGuestPassword, saveAdminPassword, saveGuestPassword } from '../api/settings';
import { Layout } from '../components/Layout';
import type { AdminEvent } from '../events/shared';
import { displayName, validatePassword, type AdminGuest } from '../guests/shared';
import { useUser } from '../hooks/useUser';
import { statusLabel } from '../rsvp/labels';

/**
 * Placeholder admin page: the guest and admin passwords (the only way to change them besides SQL)
 * and a read-only look at guests and events. Replace with the real design; the /admin/guests and
 * /admin/events API routes already support adding, editing and removing.
 */
export default function Admin() {
  const { user, password, signIn } = useUser();
  const [guestPassword, setGuestPassword] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [guests, setGuests] = useState<AdminGuest[] | null>(null);
  const [events, setEvents] = useState<AdminEvent[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [adminDraft, setAdminDraft] = useState('');
  const [adminMessage, setAdminMessage] = useState<string | null>(null);

  const slug = user?.slug;
  useEffect(() => {
    if (!slug || !password) return;
    const credentials = { slug, password };
    let cancelled = false;
    Promise.all([fetchGuestPassword(credentials), fetchAdminGuests(credentials), fetchAdminEvents(credentials)]).then(
      ([current, allGuests, allEvents]) => {
        if (cancelled) return;
        setGuestPassword(current.password);
        setDraft(current.password ?? '');
        setGuests(allGuests);
        setEvents(allEvents);
      },
      (err: unknown) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : 'Couldn’t load the admin data.');
      },
    );
    return () => {
      cancelled = true;
    };
  }, [slug, password]);

  async function savePassword(e: FormEvent) {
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
    <Layout title="Admin">
      {error && <p role="alert">{error}</p>}

      <h2>Guest password</h2>
      {guestPassword === null && guests && <p>Not set yet: only admins can sign in.</p>}
      <form onSubmit={savePassword}>
        <label>
          Everyone signs in with
          <input value={draft} onChange={(e) => setDraft(e.target.value)} autoComplete="off" />
        </label>
        <button type="submit" disabled={draft.trim() === (guestPassword ?? '')}>
          Save
        </button>
        {message && <span>{message}</span>}
      </form>

      <h2>Admin password</h2>
      <form onSubmit={saveAdmin}>
        <label>
          New admin password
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
        {adminMessage && <span>{adminMessage}</span>}
      </form>

      <h2>Guests ({guests?.length ?? '…'})</h2>
      <ul>
        {guests?.map((guest) => (
          <li key={guest.slug}>
            {displayName(guest)}
            {guest.isAdmin && ' (admin)'}: {statusLabel({ events: guest.events, responses: guest.rsvp.responses })}
          </li>
        ))}
      </ul>

      <h2>Events ({events?.length ?? '…'})</h2>
      <ul>
        {events?.map((event) => (
          <li key={event.slug}>
            {event.name}: {event.invited.length} invited,{' '}
            {Object.values(event.responses).filter(Boolean).length} attending
          </li>
        ))}
      </ul>
    </Layout>
  );
}

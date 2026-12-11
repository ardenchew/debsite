import { EVENT_TIME_ZONE } from '../events/shared';
import { displayName } from '../guests/shared';
import { useEvents } from '../hooks/useEvents';
import { useRsvp } from '../hooks/useRsvp';
import { useUser } from '../hooks/useUser';
import { statusLabel } from '../rsvp/labels';
import { cloudinarySrcSet, cloudinaryUrl, isCloudinaryId } from '../utils/cloudinary';

const when = new Intl.DateTimeFormat('en-US', {
  timeZone: EVENT_TIME_ZONE,
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

/**
 * Placeholder home page: proves sign-in, events, RSVPs and Cloudinary images all work end to end.
 * Replace it with the real design.
 */
export default function Home() {
  const { user, signOut } = useUser();
  const { events, loading, loadError, reload } = useEvents();
  const rsvp = useRsvp();
  if (!user) return null;

  return (
    <main className="page">
      <h1>Hi {user.nickname ?? user.first}!</h1>

      <h2>Your events</h2>
      {loading && !events && <p>Loading…</p>}
      {loadError && (
        <p role="alert">
          {loadError.message} <button onClick={reload}>Try again</button>
        </p>
      )}
      {events?.length === 0 && <p>No events yet.</p>}
      <ul>
        {events?.map((event) => (
          <li key={event.slug}>
            {event.image && isCloudinaryId(event.image) && (
              <img
                src={cloudinaryUrl(event.image, { w: 480, c: 'limit' })}
                srcSet={cloudinarySrcSet(event.image, [240, 480, 960])}
                sizes="240px"
                width={240}
                alt=""
              />
            )}
            <strong>{event.name}</strong>
            <div>
              {when.format(event.start_time)} · {event.location}
            </div>
            {event.attire && <div>Attire: {event.attire}</div>}
            {event.description && <p>{event.description}</p>}
          </li>
        ))}
      </ul>

      <h2>Your party’s RSVPs</h2>
      {rsvp.loading && !rsvp.data && <p>Loading…</p>}
      {rsvp.loadError && <p role="alert">{rsvp.loadError.message}</p>}
      <ul>
        {rsvp.data?.party.map((member) => (
          <li key={member.slug}>
            {displayName(member)}: {statusLabel(member)}
          </li>
        ))}
      </ul>

      <button onClick={signOut}>Sign out</button>
    </main>
  );
}

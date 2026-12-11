import { EVENT_TIME_ZONE } from '../events/shared';
import { useEvents } from '../hooks/useEvents';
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
 * Placeholder schedule section: the signed-in guest's invited events, in order. Replace with the
 * real design.
 */
export function ScheduleSection() {
  const { events, loading, loadError, reload } = useEvents();
  return (
    <section id="schedule" className="section" aria-labelledby="schedule-title">
      <div className="section__inner">
        <h2 id="schedule-title">Schedule</h2>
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
                {when.format(event.start_time)}
                {event.end_time && ` – ${when.format(event.end_time)}`} · {event.location}
              </div>
              {event.attire && <div>Attire: {event.attire}</div>}
              {event.description && <p>{event.description}</p>}
              {event.map_link && (
                <a href={event.map_link} target="_blank" rel="noreferrer">
                  Map
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

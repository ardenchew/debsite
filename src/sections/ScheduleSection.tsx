import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { AttireModal } from '../components/AttireModal';
import { WEDDING_DATE } from '../config/wedding';
import { EVENT_TIME_ZONE, toVenueTime } from '../events/shared';
import { useEvents } from '../hooks/useEvents';
import type { Event } from '../types';
import { cloudinarySrcSet, cloudinaryUrl, isCloudinaryId } from '../utils/cloudinary';
import { prefersReducedMotion } from '../utils/motion';

/** How fast the stripes scroll, as a share of the page's speed: 0.6 = 60%, so they lag behind. */
const STRIPE_RATE = 0.6;

/**
 * Parallax for the section's court stripes: while the section is on screen, sets `--stripe-shift`
 * so its background moves at `STRIPE_RATE` of the scroll speed while its content moves at full
 * speed. Does nothing for guests who ask for reduced motion.
 */
function useStripeParallax() {
  const sectionRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion()) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const { top, bottom } = section.getBoundingClientRect();
      if (bottom < 0 || top > window.innerHeight) return;
      // As the section rises by d, its content rises d and the stripes only STRIPE_RATE * d, so
      // within the section they slide down by (1 - STRIPE_RATE) * d.
      section.style.setProperty('--stripe-shift', `${(-top * (1 - STRIPE_RATE)).toFixed(1)}px`);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
  return sectionRef;
}

const dayFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: EVENT_TIME_ZONE,
  weekday: 'long',
  month: 'long',
  day: 'numeric',
});

const monthDayFormat = new Intl.DateTimeFormat('en-US', { timeZone: EVENT_TIME_ZONE, month: 'long', day: 'numeric' });
const dayOfMonthFormat = new Intl.DateTimeFormat('en-US', { timeZone: EVENT_TIME_ZONE, day: 'numeric' });
const yearFormat = new Intl.DateTimeFormat('en-US', { timeZone: EVENT_TIME_ZONE, year: 'numeric' });

/** "October 8 – 10, 2027", "September 30 – October 2, 2027", or "October 9, 2027" for one day. */
function weekendRange(first: Date, last: Date): string {
  const [a, b] = [toVenueTime(first).date, toVenueTime(last).date];
  const year = yearFormat.format(last);
  if (a === b) return `${monthDayFormat.format(first)}, ${year}`;
  const end = a.slice(0, 7) === b.slice(0, 7) ? dayOfMonthFormat.format(last) : monthDayFormat.format(last);
  return `${monthDayFormat.format(first)} – ${end}, ${year}`;
}

const timeFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: EVENT_TIME_ZONE,
  hour: 'numeric',
  minute: '2-digit',
});

/** One column of the draw: a venue-local date and its events, in order. */
interface Day {
  /** Venue date, `YYYY-MM-DD`. */
  date: string;
  events: Event[];
}

/** Groups events (already in schedule order) by their venue-local start date. */
function groupByDay(events: Event[]): Day[] {
  const days: Day[] = [];
  for (const event of events) {
    const date = toVenueTime(event.start_time).date;
    const last = days[days.length - 1];
    if (last?.date === date) last.events.push(event);
    else days.push({ date, events: [event] });
  }
  return days;
}

/** "6:00 – 9:00 PM", "5:30 – 11:00 PM", "10:00 AM", or "11:00 PM – 1:00 AM". */
function timeRange(start: Date, end?: Date): string {
  if (!end) return timeFormat.format(start);
  const period = (d: Date) => timeFormat.formatToParts(d).find((p) => p.type === 'dayPeriod')?.value;
  const startText =
    period(start) === period(end)
      ? timeFormat
          .formatToParts(start)
          .filter((p) => p.type !== 'dayPeriod')
          .map((p) => p.value)
          .join('')
          .trim()
      : timeFormat.format(start);
  return `${startText} – ${timeFormat.format(end)}`;
}

/** A blank location, or a placeholder such as "TBD", means it hasn't been decided yet. */
const locationToCome = (location: string) =>
  /^\s*(tbd|tba|to be (determined|announced|confirmed))?\.?\s*$/i.test(location);

/**
 * Where the location links: the event's own map link, or else a map search for the location.
 */
function locationHref(event: Event): string {
  if (event.map_link) return event.map_link;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.location)}`;
}

/** A small "opens in a new tab" mark: a box with an arrow leaving it. */
function NewTabIcon() {
  return (
    <svg className="bracket__newtab" viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
      <path d="M6.5 3.5h-3v9h9v-3M9 2.5h4.5V7M13.5 2.5 7.5 8.5" />
    </svg>
  );
}

/**
 * Which day opens focused: the first that is today or later (so Matchday 1 before the weekend),
 * or the last once the weekend has passed.
 */
function defaultDay(days: Day[]): string | undefined {
  const today = toVenueTime(new Date()).date;
  return (days.find((day) => day.date >= today) ?? days[days.length - 1])?.date;
}

/** An SVG path of the branch joining one column's slots to the next column's. */
interface Branch {
  /** Index of the column on the branch's left. */
  from: number;
  d: string;
}

/**
 * Measures the slots and draws the bracket's branches between neighboring columns: a stub out of
 * each slot on the left, a spine halfway across the gap, and a stub into each slot on the right,
 * the way a draw sheet's lines join. Returns nothing while the columns are stacked (phones).
 */
function useBranches(days: Day[], focused: string | undefined) {
  const bracketRef = useRef<HTMLDivElement>(null);
  const [branches, setBranches] = useState<{ width: number; height: number; paths: Branch[] }>();

  const measure = useCallback(() => {
    const bracket = bracketRef.current;
    if (!bracket) return;
    const origin = bracket.getBoundingClientRect();
    const columns = [...bracket.querySelectorAll<HTMLElement>('.bracket__day')].map((day) =>
      [...day.querySelectorAll<HTMLElement>('.bracket__slot')].map((slot) => {
        const r = slot.getBoundingClientRect();
        return { left: r.left - origin.left, right: r.right - origin.left, y: r.top - origin.top + r.height / 2 };
      }),
    );
    // Stacked: the columns overlap horizontally, so there is no gap to draw across.
    const stacked = columns.length > 1 && columns[1][0] && columns[0][0] && columns[1][0].left < columns[0][0].right;
    const paths: Branch[] = [];
    if (!stacked) {
      for (let i = 0; i + 1 < columns.length; i++) {
        const [left, right] = [columns[i], columns[i + 1]];
        if (!left.length || !right.length) continue;
        const x1 = Math.max(...left.map((s) => s.right));
        const x2 = Math.min(...right.map((s) => s.left));
        const mid = Math.round((x1 + x2) / 2) + 0.5;
        const ys = [...left, ...right].map((s) => Math.round(s.y) + 0.5);
        const d = [
          ...left.map((s) => `M${x1} ${Math.round(s.y) + 0.5}H${mid}`),
          `M${mid} ${Math.min(...ys)}V${Math.max(...ys)}`,
          ...right.map((s) => `M${mid} ${Math.round(s.y) + 0.5}H${x2}`),
        ].join('');
        paths.push({ from: i, d });
      }
    }
    setBranches({ width: origin.width, height: origin.height, paths });
  }, []);

  // Re-measure whenever anything in the draw changes size, and on every frame while the focus
  // change animates (columns widen and narrow, details open and close).
  useLayoutEffect(() => {
    const bracket = bracketRef.current;
    if (!bracket) return;
    measure();
    const resizes = new ResizeObserver(measure);
    resizes.observe(bracket);
    for (const slot of bracket.querySelectorAll('.bracket__slot')) resizes.observe(slot);
    let frame = 0;
    const until = performance.now() + 700;
    const tick = () => {
      measure();
      if (performance.now() < until) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      resizes.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [measure, days, focused]);

  return { bracketRef, branches };
}

/**
 * The schedule as a tennis draw sheet, read left to right: each column is a day ("Matchday 1",
 * "Matchday 2", …, numbered from the guest's own events), its events are match slots, and thin
 * branches join each day to the next. Choosing a day (its header, or anywhere in its column)
 * brings its events forward with their details and dims the rest; the branches into and out of it
 * light up. On phones the columns stack, joined by a rail down the left. Behind it all, the court
 * stripes scroll slower than the page.
 */
export function ScheduleSection() {
  const { events, loading, loadError, reload } = useEvents();
  const days = useMemo(() => groupByDay(events ?? []), [events]);
  const [chosen, setChosen] = useState<string>();
  const focused = days.some((day) => day.date === chosen) ? chosen : defaultDay(days);
  const focusedIndex = days.findIndex((day) => day.date === focused);
  const weddingDay = toVenueTime(WEDDING_DATE).date;
  const { bracketRef, branches } = useBranches(days, focused);
  const headers = useRef<(HTMLButtonElement | null)[]>([]);
  const [attireFor, setAttireFor] = useState<Event & { attire: string }>();
  const sectionRef = useStripeParallax();

  const onHeaderKey = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const next = {
      ArrowRight: index + 1,
      ArrowDown: index + 1,
      ArrowLeft: index - 1,
      ArrowUp: index - 1,
      Home: 0,
      End: days.length - 1,
    }[e.key];
    if (next === undefined || next < 0 || next >= days.length) return;
    e.preventDefault();
    setChosen(days[next].date);
    headers.current[next]?.focus();
  };

  return (
    <section ref={sectionRef} id="schedule" className="section schedule" aria-labelledby="schedule-title">
      <div className="schedule__inner">
        <header className="schedule__head">
          <h2 id="schedule-title">Schedule</h2>
          <div className="schedule__flourish" aria-hidden="true">
            <span className="schedule__diamond" />
          </div>
          {days.length > 0 && (
            <p className="schedule__dates">
              {weekendRange(days[0].events[0].start_time, days[days.length - 1].events[0].start_time)}
            </p>
          )}
        </header>
        {loading && !events && <p className="schedule__status">Loading…</p>}
        {loadError && (
          <p className="schedule__status" role="alert">
            {loadError.message} <button onClick={reload}>Try again</button>
          </p>
        )}
        {events?.length === 0 && <p className="schedule__status">Details to come.</p>}
        {days.length > 0 && (
          <div ref={bracketRef} className="bracket">
            {branches && (
              <svg
                className="bracket__branches"
                width={branches.width}
                height={branches.height}
                viewBox={`0 0 ${branches.width} ${branches.height}`}
                aria-hidden="true"
              >
                {branches.paths.map((b) => (
                  <path key={b.from} className="bracket__branch" d={b.d} />
                ))}
                {/* The branches into and out of the focused day, traced over the rest. Keyed by
                    the focused day, so they draw in afresh each time it changes. */}
                {branches.paths
                  .filter((b) => b.from === focusedIndex - 1 || b.from === focusedIndex)
                  .map((b) => (
                    <path
                      key={`${focused}-${b.from}`}
                      className={`bracket__branch bracket__branch--lit bracket__branch--${b.from < focusedIndex ? 'in' : 'out'}`}
                      d={b.d}
                      pathLength={1}
                    />
                  ))}
              </svg>
            )}
            <ol
              className="bracket__days"
              style={{ gridTemplateColumns: days.map((d) => (d.date === focused ? '1.9fr' : '1fr')).join(' ') }}
            >
              {days.map((day, index) => {
                const isFocused = day.date === focused;
                const id = `matchday-${day.date}`;
                return (
                  <li
                    key={day.date}
                    className={[
                      'bracket__day',
                      isFocused ? 'bracket__day--focused' : 'bracket__day--receded',
                      day.date === weddingDay && 'bracket__day--final',
                      index < focusedIndex && 'bracket__day--before',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    // A click anywhere in a receded column brings it forward; the header button is
                    // the keyboard's way in.
                    onClick={isFocused ? undefined : () => setChosen(day.date)}
                  >
                    <h3 className="bracket__header">
                      <button
                        ref={(el) => {
                          headers.current[index] = el;
                        }}
                        type="button"
                        className="bracket__toggle"
                        aria-expanded={isFocused}
                        aria-current={isFocused ? 'step' : undefined}
                        aria-controls={id}
                        onClick={() => setChosen(day.date)}
                        onKeyDown={(e) => onHeaderKey(e, index)}
                      >
                        <span className="bracket__round">Matchday {index + 1}</span>
                        <span className="bracket__date">{dayFormat.format(day.events[0].start_time)}</span>
                        {day.date === weddingDay && <span className="bracket__final">The Wedding Day</span>}
                      </button>
                    </h3>
                    <ul id={id} className="bracket__slots">
                      {day.events.map((event) => (
                        <li key={event.slug} className="bracket__slot">
                          <p className="bracket__time">{timeRange(event.start_time, event.end_time)}</p>
                          <p className="bracket__name">{event.name}</p>
                          <div className="bracket__more" inert={!isFocused}>
                            <div className="bracket__details">
                              {event.image && isCloudinaryId(event.image) && (
                                <img
                                  className="bracket__image"
                                  src={cloudinaryUrl(event.image, { w: 640, c: 'limit' })}
                                  srcSet={cloudinarySrcSet(event.image, [320, 640, 960])}
                                  sizes="(max-width: 44rem) 90vw, 30rem"
                                  alt=""
                                />
                              )}
                              <dl className="bracket__facts">
                                <dt>Location</dt>
                                <dd>
                                  {locationToCome(event.location) ? (
                                    <span className="bracket__tbd">Location to come</span>
                                  ) : (
                                    <a
                                      href={locationHref(event)}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="bracket__location"
                                    >
                                      {event.location}
                                      <NewTabIcon />
                                      <span className="sr-only"> (map, opens in a new tab)</span>
                                    </a>
                                  )}
                                </dd>
                                <dt>Attire</dt>
                                <dd>
                                  {event.attire ? (
                                    <button
                                      type="button"
                                      className="bracket__attire"
                                      aria-haspopup="dialog"
                                      onClick={() => event.attire && setAttireFor({ ...event, attire: event.attire })}
                                    >
                                      {event.attire}
                                    </button>
                                  ) : (
                                    <span className="bracket__tbd">To come</span>
                                  )}
                                </dd>
                              </dl>
                              {event.description && <p className="bracket__description">{event.description}</p>}
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </div>
      {attireFor && <AttireModal event={attireFor} onClose={() => setAttireFor(undefined)} />}
    </section>
  );
}

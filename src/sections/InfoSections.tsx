import { useState, type ReactNode } from 'react';
import { FrameCorner, FrameCrest, FrameDivider } from '../components/FrameOrnaments';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { cloudinaryUrl } from '../utils/cloudinary';

/*
 * The weekend's practical information, in three sections between the Schedule and Gifts:
 * Accommodations (the Info tab's target, id "info"), Travel ("travel") and Plan your trip ("plan",
 * in PlanSection.tsx).
 * The copy is placeholder until the couple confirms it: anything not yet settled is marked with a
 * small "TBD" tag. It isn't editable from Admin yet.
 */

/** A small brass "TBD" tag for copy that is still a placeholder. */
export function Tbd({ children = 'TBD' }: { children?: ReactNode }) {
  return <span className="tbd">{children}</span>;
}

/** A fine brass rule with a small diamond at its centre, under a section's title. */
function Rule() {
  return (
    <span className="info-rule" aria-hidden="true">
      <span className="info-rule__diamond" />
    </span>
  );
}

interface HeadProps {
  id: string;
  kicker?: string;
  title: string;
  children?: ReactNode;
}

/** A section's heading: a small-caps kicker, the title in the display face, a rule and a lede. */
function Head({ id, kicker, title, children }: HeadProps) {
  return (
    <header className="info-head">
      {kicker && <p className="info-head__kicker">{kicker}</p>}
      <h2 id={id} className="info-head__title">
        {title}
      </h2>
      <Rule />
      {children && <p className="info-head__lede">{children}</p>}
    </header>
  );
}

/** A small arrow leaving a box, after a link that opens in a new tab. */
function NewTabIcon() {
  return (
    <svg className="stay-card__newtab" viewBox="0 0 16 16" width="13" height="13" aria-hidden="true">
      <path d="M6.5 3.5h-3v9h9v-3M9 2.5h4.5V7M13.5 2.5 7.5 8.5" />
    </svg>
  );
}

/** The venue, the Newport Casino's piazza, behind Accommodations (Cloudinary, 724 × 483). */
const VENUE_PHOTO = 'debsite/venue';

/** Other places to stay, picked by the couple; not part of the room block. */
const NEARBY_HOTELS = [
  {
    name: 'Hotel Viking',
    address: 'One Bellevue Avenue, Newport',
    note: 'A grand 1926 hotel on Historic Hill.',
    distance: 'A short walk to the venue',
  },
  {
    name: 'Newport Beach Hotel & Suites',
    address: 'One Wave Avenue, Middletown',
    note: 'Rooms and suites, a short walk from Easton’s Beach.',
    distance: 'A short drive to the venue',
  },
  {
    name: 'Wyndham Newport Hotel',
    address: '240 Aquidneck Avenue, Middletown',
    note: 'Just up the road from Easton’s Beach.',
    distance: 'A short drive to the venue',
  },
  {
    name: 'Atlantic Beach Hotel Newport',
    address: '28 Aquidneck Avenue, Middletown',
    note: 'Close to Easton’s Beach, with an indoor pool and a rooftop terrace.',
    distance: 'A short drive to the venue',
  },
];

/** The hotel's place on Google Maps, found by its name and address. */
const hotelMapHref = ({ name, address }: { name: string; address: string }) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name}, ${address}, RI`)}`;

/**
 * Accommodations, the Info tab's target: the venue's photo under a soft sage wash, with only the
 * large titles over it. The room block is one large card in the site's Victorian frame (notched
 * corners, a double rule, crests above and below) with both hotels in it; a few nearby hotels are smaller cards below.
 */
export function AccommodationsSection() {
  return (
    <section id="info" className="section info info--stay" aria-labelledby="stay-title">
      <img
        className="stay__photo"
        src={cloudinaryUrl(VENUE_PHOTO, { w: 1200, c: 'limit' })}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
      />
      <div className="info__inner info__inner--wide stay__inner">
        <Head id="stay-title" title="Where to Stay" />

        <div className="stay-block">
          <FrameCrest className="stay-block__crest stay-block__crest--top" emblem="rings" />
          <article className="stay-block__card" aria-labelledby="stay-block-name">
            <FrameCorner className="stay-block__corner stay-block__corner--tl" />
            <FrameCorner className="stay-block__corner stay-block__corner--tr" />
            <FrameCorner className="stay-block__corner stay-block__corner--bl" />
            <FrameCorner className="stay-block__corner stay-block__corner--br" />
            <h3 id="stay-block-name" className="stay-block__name">
              Hotel Block
            </h3>
            <FrameDivider className="stay-block__divider" />
            <p className="stay-block__note">
              We’ve reserved rooms at Howard Johnson Inn and Quality Inn & Suites Middletown. We
              encourage you to book early to secure your accommodations.
            </p>
            <ul className="stay-block__hotels">
              <li className="stay-block__hotel">
                <h4 className="stay-block__hotel-name">Howard Johnson Inn</h4>
                <p>
                  Call <a href="tel:+14018492000">(401) 849-2000</a> and request a room from the
                  Kwan/Fisher Wedding Block.
                </p>
                <p>Group code: 100727KWA</p>
                <p className="stay-block__by">Book by August 27, 2027</p>
              </li>
              <li className="stay-block__hotel">
                <h4 className="stay-block__hotel-name">Quality Inn & Suites Middletown</h4>
                <p>
                  <a
                    href="https://groups.wyndhamhotels.com/housing/kwan-fisher-wedding-ci70usu1"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Book our room block
                    <NewTabIcon />
                  </a>
                </p>
                <p className="stay-block__by">Book before September 6, 2027</p>
              </li>
            </ul>
          </article>
          <FrameCrest className="stay-block__crest stay-block__crest--bottom" emblem="tennis-ball" flip />
        </div>

        <h3 className="stay__nearby-title">Nearby favorites</h3>
        <ul className="stay__cards">
          {NEARBY_HOTELS.map((hotel) => (
            <li key={hotel.name} className="stay-card">
              <h4 className="stay-card__name">
                <a href={hotelMapHref(hotel)} target="_blank" rel="noreferrer">
                  <span className="stay-card__title">{hotel.name}</span>
                  <NewTabIcon />
                  <span className="sr-only"> (map, opens in a new tab)</span>
                </a>
              </h4>
              <p className="stay-card__address">{hotel.address}</p>
              <p>{hotel.note}</p>
              <p>{hotel.distance}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

type TravelKind = 'air' | 'car' | 'park';

/** Fine-line brass icons for the three ways in. */
function TravelIcon({ kind }: { kind: TravelKind }) {
  return (
    <svg className="travel__icon" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
        {kind === 'air' && (
          <path d="M4 18.5 L28 11.5 C29.6 11 29.8 13 28.4 13.6 L19 17.6 L13.5 26 L11 26.6 L13.4 19.4 L7.6 21.4 L5.6 24 L4 24.3 L5 20.2 Z" />
        )}
        {kind === 'car' && (
          <>
            <path d="M4.5 21 V17.5 L7.5 11.5 C7.9 10.7 8.6 10.3 9.5 10.3 H22.5 C23.4 10.3 24.1 10.7 24.5 11.5 L27.5 17.5 V21 Z" />
            <path d="M7 17.5 H25" />
            <circle cx="10" cy="22.5" r="2.2" />
            <circle cx="22" cy="22.5" r="2.2" />
          </>
        )}
        {kind === 'park' && (
          <>
            <rect x="6" y="5" width="20" height="22" rx="2" />
            <path d="M13 22 V10 H17.5 C19.9 10 21.5 11.5 21.5 13.6 C21.5 15.7 19.9 17.2 17.5 17.2 H13" />
          </>
        )}
      </g>
    </svg>
  );
}

/** Where the three ways stack into one column: keep in step with .travel__ways in index.css. */
const TRAVEL_STACKED_QUERY = '(max-width: 56rem)';

interface TravelWayProps {
  kind: TravelKind;
  title: string;
  stacked: boolean;
  openKind: TravelKind | null;
  onToggle: (kind: TravelKind | null) => void;
  children: ReactNode;
}

/**
 * One way in. Side by side on wide screens, its details always show; stacked on small ones, they
 * fold under the heading like the Questions, and opening one closes the others.
 */
function TravelWay({ kind, title, stacked, openKind, onToggle, children }: TravelWayProps) {
  const id = `travel-${kind}`;
  const panelId = `${id}-details`;
  const open = openKind === kind;

  if (!stacked) {
    return (
      <article className="travel__way" aria-labelledby={id}>
        <TravelIcon kind={kind} />
        <h3 id={id}>{title}</h3>
        {children}
      </article>
    );
  }

  return (
    <article className={open ? 'travel__way travel__way--open' : 'travel__way'} aria-labelledby={id}>
      <h3>
        <button
          type="button"
          className="faq__button travel__button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => onToggle(open ? null : kind)}
        >
          <TravelIcon kind={kind} />
          <span id={id}>{title}</span>
          <span className="faq__mark" aria-hidden="true" />
        </button>
      </h3>
      <div id={panelId} className="faq__panel" inert={!open}>
        <div className="travel__details">{children}</div>
      </div>
    </article>
  );
}

export function TravelSection() {
  const stacked = useMediaQuery(TRAVEL_STACKED_QUERY);
  const [openKind, setOpenKind] = useState<TravelKind | null>(null);
  const fold = { stacked, openKind, onToggle: setOpenKind };

  return (
    <section id="travel" className="section info info--travel" aria-labelledby="travel-title">
      <div className="info__inner info__inner--wide">
        <Head id="travel-title" kicker="Getting to Newport" title="Travel" />

        <div className="travel__ways">
          <TravelWay kind="air" title="By air" {...fold}>
            <p>
              <strong>Providence (PVD)</strong> is the closest airport, about 40 minutes’ drive.
            </p>
            <p>
              <strong>Boston Logan (BOS)</strong> has the most flights, about 1 hour 45 minutes away,
              longer on a Friday afternoon.
            </p>
          </TravelWay>

          <TravelWay kind="car" title="By car" {...fold}>
            <p>
              Newport is about 3 hours from New York and 1½ hours from Boston. The last stretch
              crosses the Claiborne Pell (Newport) Bridge, which has a toll.
            </p>
            <p>
              <strong>Amtrak</strong> runs to Providence and Kingston, each about 40 minutes from
              town by car.
            </p>
          </TravelWay>

          <TravelWay kind="park" title="Parking" {...fold}>
            <p>
              The Tennis Hall of Fame doesn’t have a public parking lot. There is street parking on
              Bellevue Avenue and public lots nearby.
            </p>
            <p>
              We’ll be offering complimentary shuttles from the room blocks. If you’re staying
              elsewhere, we suggest a taxi or rideshare.
            </p>
          </TravelWay>
        </div>
      </div>
    </section>
  );
}

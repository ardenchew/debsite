import type { ReactNode } from 'react';
import { FrameCorner, FrameCrest, FrameDivider } from '../components/FrameOrnaments';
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

/** The venue, the Newport Casino's piazza, behind Accommodations (Cloudinary, 724 × 483). */
const VENUE_PHOTO = 'debsite/venue';

/** Placeholder picks near the venue until the couple confirms them; not part of the room block. */
const NEARBY_HOTELS = [
  {
    name: 'Hotel Viking',
    address: 'One Bellevue Avenue',
    note: 'A grand 1926 hotel on Historic Hill.',
    distance: 'A short walk to the venue',
  },
  {
    name: 'The Vanderbilt',
    address: '41 Mary Street',
    note: 'A Gilded Age mansion turned intimate hotel.',
    distance: 'A few minutes from the venue',
  },
  {
    name: 'Castle Hill Inn',
    address: '590 Ocean Drive',
    note: 'A quiet inn on the water at the mouth of the bay.',
    distance: 'About 10 minutes by car',
  },
];

/**
 * Accommodations, the Info tab's target: the venue's photo under a soft sage wash, with only the
 * large titles over it. The room block is one large card in the site's Victorian frame (notched
 * corners, a double rule, crests above and below); a few nearby hotels are smaller cards below.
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
            <p className="stay-block__kicker">Our room block</p>
            <h3 id="stay-block-name" className="stay-block__name">
              Hotel to be announced <Tbd />
            </h3>
            <FrameDivider className="stay-block__divider" />
            <p className="stay-block__note">
              We’re holding rooms for the weekend. October is still a busy season in Newport, so we
              suggest booking early.
            </p>
            <dl className="stay-block__facts">
              <div>
                <dt>Nights</dt>
                <dd>October 8 – 10, 2027</dd>
              </div>
              <div>
                <dt>Rate</dt>
                <dd>
                  Group rate <Tbd />
                </dd>
              </div>
              <div>
                <dt>Book by</dt>
                <dd>
                  Cut-off date <Tbd />
                </dd>
              </div>
            </dl>
            <p className="stay-block__soon">Booking link coming soon</p>
          </article>
          <FrameCrest className="stay-block__crest stay-block__crest--bottom" emblem="tennis-ball" flip />
        </div>

        <h3 className="stay__nearby-title">Nearby favorites</h3>
        <ul className="stay__cards">
          {NEARBY_HOTELS.map((hotel) => (
            <li key={hotel.name} className="stay-card">
              <h4 className="stay-card__name">{hotel.name}</h4>
              <p className="stay-card__address">{hotel.address}, Newport</p>
              <p>{hotel.note}</p>
              <p>{hotel.distance}</p>
              <p className="stay-card__soon">
                Link <Tbd />
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Fine-line brass icons for the three ways in. */
function TravelIcon({ kind }: { kind: 'air' | 'car' | 'park' }) {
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

export function TravelSection() {
  return (
    <section id="travel" className="section info info--travel" aria-labelledby="travel-title">
      <div className="info__inner info__inner--wide">
        <Head id="travel-title" kicker="Getting to Newport" title="Travel" />

        <div className="travel__ways">
          <article className="travel__way" aria-labelledby="travel-air">
            <TravelIcon kind="air" />
            <h3 id="travel-air">By air</h3>
            <p>
              <strong>Providence (PVD)</strong> is the closest airport, about 40 minutes’ drive.
            </p>
            <p>
              <strong>Boston Logan (BOS)</strong> has the most flights, about 1 hour 45 minutes away,
              longer on a Friday afternoon.
            </p>
            <p className="travel__aside">
              Shuttles from either airport <Tbd />
            </p>
          </article>

          <article className="travel__way" aria-labelledby="travel-car">
            <TravelIcon kind="car" />
            <h3 id="travel-car">By car</h3>
            <p>
              Newport is about 3 hours from New York and 1½ hours from Boston. The last stretch
              crosses the Claiborne Pell (Newport) Bridge, which has a toll.
            </p>
            <p>
              <strong>Amtrak</strong> runs to Providence and Kingston, each about 40 minutes from
              town by car.
            </p>
          </article>

          <article className="travel__way" aria-labelledby="travel-park">
            <TravelIcon kind="park" />
            <h3 id="travel-park">Parking</h3>
            <p>
              The Hall of Fame sits on Bellevue Avenue, with street parking and public lots nearby.
              Spaces go quickly on a fall weekend.
            </p>
            <p>
              We’d love for you to leave the car at the hotel: a shuttle between the room block and
              the venue <Tbd />, and taxis and rideshares run around town.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}

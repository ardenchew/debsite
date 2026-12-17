import type { ReactNode } from 'react';

/*
 * The weekend's practical information, in three sections between the Schedule and Gifts:
 * Accommodations (the Info tab's target, id "info"), Travel ("travel") and Plan your trip ("plan").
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
  kicker: string;
  title: string;
  children?: ReactNode;
}

/** A section's heading: a small-caps kicker, the title in the display face, a rule and a lede. */
function Head({ id, kicker, title, children }: HeadProps) {
  return (
    <header className="info-head">
      <p className="info-head__kicker">{kicker}</p>
      <h2 id={id} className="info-head__title">
        {title}
      </h2>
      <Rule />
      {children && <p className="info-head__lede">{children}</p>}
    </header>
  );
}

const NEARBY_HOTELS = [
  { name: 'Hotel Viking', note: 'Historic Hill, a short walk to the venue' },
  { name: 'The Vanderbilt', note: 'Off Bellevue Avenue, a few minutes away' },
  { name: 'Gurney’s Newport', note: 'On Goat Island, across the harbor' },
  { name: 'Castle Hill Inn', note: 'On Ocean Drive, for a quieter stay' },
];

export function AccommodationsSection() {
  return (
    <section id="info" className="section info info--stay" aria-labelledby="stay-title">
      <div className="info__inner">
        <Head id="stay-title" kicker="Weekend Information" title="Accommodations">
          We’re holding a block of rooms in Newport for the weekend of October 8 – 10. October is
          still a busy season here, so we suggest booking early.
        </Head>

        <article className="stay-card" aria-labelledby="stay-block">
          <p className="stay-card__kicker">Our room block</p>
          <h3 id="stay-block" className="stay-card__name">
            Hotel to be announced <Tbd />
          </h3>
          <dl className="stay-card__facts">
            <div>
              <dt>Nights</dt>
              <dd>Friday, October 8 – Sunday, October 10, 2027</dd>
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
          <p className="stay-card__soon">Booking link coming soon</p>
        </article>

        <div className="stay-nearby">
          <h3 className="stay-nearby__title">Also nearby</h3>
          <ul className="stay-nearby__list">
            {NEARBY_HOTELS.map((hotel) => (
              <li key={hotel.name}>
                <span className="stay-nearby__name">{hotel.name}</span>
                <span className="stay-nearby__note">{hotel.note}</span>
              </li>
            ))}
          </ul>
          <p className="stay-nearby__aside">
            A few of our favorites, not part of the block. Links <Tbd />
          </p>
        </div>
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

const THINGS_TO_DO = [
  {
    name: 'The Cliff Walk',
    text: 'Three and a half miles along the ocean, between the mansions’ lawns and the rocks. The first stretch from Memorial Boulevard is an easy, paved stroll.',
  },
  {
    name: 'The Mansions',
    text: 'The Breakers, Marble House and The Elms, the Gilded Age “summer cottages” of Bellevue Avenue, are open for tours.',
  },
  {
    name: 'Bowen’s Wharf',
    text: 'Cobblestones, shops and oyster bars on the harbor, with Bannister’s Wharf and Thames Street next door.',
  },
  {
    name: 'Ocean Drive',
    text: 'Ten miles of coastline by car or bike, past Brenton Point, a good place to watch the sun set over the bay.',
  },
  {
    name: 'The Tennis Hall of Fame',
    text: 'The museum in the old Newport Casino, where the US National Championships were first played in 1881.',
  },
  {
    name: 'A sail on the harbor',
    text: 'Schooners and harbor tours leave from the wharves through mid-October. Times and booking vary by season.',
  },
];

export function PlanSection() {
  return (
    <section id="plan" className="section info info--plan" aria-labelledby="plan-title">
      <div className="info__inner info__inner--wide">
        <header className="plan__head">
          <p className="plan__script" aria-hidden="true">
            Newport
          </p>
          <h2 id="plan-title" className="plan__title">
            Plan your trip
          </h2>
          <p className="info-head__lede">
            If you can stay a little longer, here are a few of our favorite ways to spend an early
            October day by the sea.
          </p>
        </header>

        <ol className="plan__list">
          {THINGS_TO_DO.map((thing, i) => (
            <li key={thing.name} className="plan__item">
              <span className="plan__number" aria-hidden="true">
                No. {i + 1}
              </span>
              <h3 className="plan__name">{thing.name}</h3>
              <p>{thing.text}</p>
            </li>
          ))}
        </ol>

        <p className="plan__aside">More recommendations, restaurants included, to come.</p>
      </div>
    </section>
  );
}

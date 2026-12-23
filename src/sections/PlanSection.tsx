import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { resolveAsset } from '../utils/asset';
import { prefersReducedMotion } from '../utils/motion';

/**
 * The watercolor map of Newport (Cloudinary `debsite/map`, 2400 × 3000), with its "Newport, RI"
 * lettering painted out, served from public/img at three widths.
 */
const MAP_WIDTHS = [800, 1200, 1800];
const mapSrcSet = (ext: string) =>
  MAP_WIDTHS.map((w) => `${resolveAsset(`img/newport-map-${w}.${ext}`)} ${w}w`).join(', ');
const MAP_SIZES = '(max-width: 56rem) 92vw, 31rem';

interface Thing {
  name: string;
  text: string;
  /** Where the pin's tip lands, as a share of the map's width and height (%). */
  x: number;
  y: number;
}

/** Placeholder picks until the couple confirms them. Pins sit beside the map's own labels. */
const THINGS_TO_DO: Thing[] = [
  {
    name: 'Co-Dough Bakery',
    text: 'Sourdough cinnamon buns and donuts, baked fresh at 95 Broadway. They often sell out, so go early.',
    x: 67.5,
    y: 40,
  },
  {
    name: 'Newport Craft and Distillery',
    text: 'Local beer and spirits at 293 JT Connell Highway, north of downtown, with tours and tastings. Check the hours before you go.',
    x: 62.5,
    y: 22.5,
  },
  {
    name: 'The Cliff Walk',
    text: 'Three and a half miles along the ocean, between the mansions’ lawns and the rocks. The first stretch from Memorial Boulevard is an easy, paved stroll.',
    x: 84.6,
    y: 47.6,
  },
  {
    name: 'The Mansions',
    text: 'The Breakers, Marble House and The Elms, the Gilded Age “summer cottages” of Bellevue Avenue, are open for tours.',
    x: 78.8,
    y: 61.8,
  },
  {
    name: 'Bowen’s Wharf',
    text: 'Cobblestones, shops and oyster bars on the harbor, with Bannister’s Wharf and Thames Street next door.',
    x: 59.6,
    y: 45.6,
  },
  {
    name: 'Ocean Drive',
    text: 'Ten miles of coastline by car or bike, past Brenton Point, a good place to watch the sun set over the bay.',
    x: 31.2,
    y: 88,
  },
  {
    name: 'A Sail on the Harbor',
    text: 'Schooners and harbor tours leave from the wharves through mid-October. Times and booking vary by season.',
    x: 56.2,
    y: 54.6,
  },
];

/**
 * How much of the map must be on screen before the pins drop in. The pins sit 22–88% of the way
 * down the map, so dropping them as soon as its top shows would play the fall below the fold:
 * this waits until they're all in view. On a screen shorter than that, it settles for most of
 * what the screen can hold.
 */
const DROP_SHARE = 0.75;
const RATIOS = Array.from({ length: 21 }, (_, i) => i / 20);

/**
 * `landed` turns on once the map is well into view, which drops the pins. Scrolling back while
 * it's on screen leaves them where they are; once it has left the screen entirely it turns off
 * again (unseen), so the next time the map comes into view the pins drop afresh. With reduced
 * motion the pins are simply there.
 */
function useLanded() {
  const ref = useRef<HTMLDivElement>(null);
  const [landed, setLanded] = useState(prefersReducedMotion);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          setLanded(false);
          return;
        }
        const height = entry.boundingClientRect.height || 1;
        const needed = Math.min(DROP_SHARE, (0.85 * window.innerHeight) / height);
        if (entry.intersectionRatio >= needed - 0.001) setLanded(true);
      },
      { threshold: RATIOS },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { ref, landed };
}

/** A map pin: a teardrop with its number in the head. */
function PinShape() {
  return (
    <svg className="plan-pin__shape" viewBox="0 0 30 40" width="30" height="40" aria-hidden="true">
      <path d="M15 1.5 C7.5 1.5 2 7 2 14.2 C2 23.5 15 38.5 15 38.5 C15 38.5 28 23.5 28 14.2 C28 7 22.5 1.5 15 1.5 Z" />
    </svg>
  );
}

/**
 * Plan your trip: a watercolor map of Newport, slightly askew and melting into the band's pale
 * water, beside the list of things to do.
 * As the map scrolls into view its pins drop in one by one. Choosing a thing on the list lights
 * its pin; choosing a pin opens its thing on the list.
 */
export function PlanSection() {
  const [active, setActive] = useState(0);
  const { ref: mapRef, landed } = useLanded();
  const baseId = useId();
  const textId = (i: number) => `${baseId}-thing-${i}`;

  return (
    <section id="plan" className="section info info--plan" aria-labelledby="plan-title">
      <div className="info__inner info__inner--wide plan__layout">
        <header className="plan__head">
          <p className="plan__kicker">While you’re here</p>
          <h2 id="plan-title" className="plan__title">
            Plan your trip
          </h2>
          <p className="plan__lede">
            If you can stay a little longer, here are a few of our favorite ways to spend an early
            October day by the sea.
          </p>
        </header>

        <div ref={mapRef} className={landed ? 'plan__map plan__map--landed' : 'plan__map'}>
          <div className="plan__paper">
            <picture>
              <source type="image/avif" srcSet={mapSrcSet('avif')} sizes={MAP_SIZES} />
              <source type="image/webp" srcSet={mapSrcSet('webp')} sizes={MAP_SIZES} />
              <img
                className="plan__img"
                src={resolveAsset('img/newport-map-1200.jpg')}
                srcSet={mapSrcSet('jpg')}
                sizes={MAP_SIZES}
                width={2400}
                height={3000}
                alt="A watercolor map of Newport, Rhode Island: the harbor and Goat Island, the Newport Bridge, Bellevue Avenue's mansions along the Cliff Walk, and Ocean Drive round to Brenton Point."
                loading="lazy"
                decoding="async"
              />
            </picture>
            {THINGS_TO_DO.map((thing, i) => (
              <button
                key={thing.name}
                type="button"
                className={i === active ? 'plan-pin plan-pin--active' : 'plan-pin'}
                style={{ '--x': `${thing.x}%`, '--y': `${thing.y}%`, '--i': i } as CSSProperties}
                aria-label={`No. ${i + 1}, ${thing.name}`}
                aria-pressed={i === active}
                aria-controls={textId(i)}
                onClick={() => setActive(i)}
              >
                <span className="plan-pin__drop">
                  <PinShape />
                  <span className="plan-pin__num" aria-hidden="true">
                    {i + 1}
                  </span>
                </span>
                <span className="plan-pin__shadow" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>

        <ol className="plan__list">
          {THINGS_TO_DO.map((thing, i) => {
            const open = i === active;
            return (
              <li key={thing.name} className={open ? 'plan__item plan__item--active' : 'plan__item'}>
                <h3 className="plan__name">
                  <button
                    type="button"
                    className="plan__pick"
                    aria-expanded={open}
                    aria-controls={textId(i)}
                    onClick={() => setActive(i)}
                  >
                    <span className="plan__number" aria-hidden="true">
                      No. {i + 1}
                    </span>
                    <span>{thing.name}</span>
                  </button>
                </h3>
                {/* Grows from 0fr to 1fr so the height can ease open; inert while closed. */}
                <div id={textId(i)} className="plan__text" inert={!open}>
                  <div className="plan__text-inner">
                    <p>{thing.text}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

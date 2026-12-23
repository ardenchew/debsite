import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { TennisBall } from '../components/TennisBall';
import { PARTY, type PartyMember } from '../config/party';
import { resolveAsset } from '../utils/asset';
import { cloudinaryUrl } from '../utils/cloudinary';
import { prefersReducedMotion } from '../utils/motion';
import { dropBalls, type DroppedBall } from '../utils/tennisBalls';

const WIDTHS = [320, 480, 720];
const SIZES = '(max-width: 60rem) 45vw, 19rem';

/** Seconds between two rows that come into view at the same moment. */
const ROW_WAIT = 0.45;
/** A touch that moves further than this (px) before lifting is a drag, not a tap. */
const TAP_SLOP = 10;
/** After a tap, ignore the click that follows it for this long (ms). */
const TAP_CLICK_MS = 800;
/** At most this many tennis balls in the air over one portrait. */
const MAX_BALLS = 12;

/* Named formats and sRGB rather than `f_auto`, for iPhone Safari: see PolaroidGrid. */
type Format = 'avif' | 'webp' | 'jpg';
const photoUrl = ({ photo, crop }: PartyMember, w: number, f: Format) =>
  cloudinaryUrl(photo, { crop, w, h: (w * 5) / 4, c: 'fill', g: 'auto', f, cs: 'srgb' });
/** How far the page scrolls, in pixels, before a coloured portrait lets go. */
const SCROLL_SLOP = 24;

const srcSet = (member: PartyMember, f: Format) => WIDTHS.map((w) => `${photoUrl(member, w, f)} ${w}w`).join(', ');

/**
 * The wedding party (src/config/party.ts): black-and-white portraits that scroll over a dark,
 * softly blurred photo of hanging amaranth. The photo and the title are sticky layers as tall as the
 * screen, so they hold still from when the section fills the screen until its last row, then leave
 * with it (`background-attachment: fixed` doesn't work on iPhones). The photo's vignette closes in
 * as the section arrives.
 *
 * A portrait eases into a faded-film colour and zooms in a touch, inside its frame, with a vignette
 * centred on the face, while the mouse or keyboard focus is on it. On touch screens a tap does it,
 * until a second tap, or a tap anywhere else. Scrolling undoes either.
 *
 * Clicking or tapping a portrait also drops a couple of small tennis balls from that spot, unless the
 * guest prefers reduced motion.
 */
export function PartySection() {
  const [tapped, setTapped] = useState<number | null>(null);
  const grid = useRef<HTMLUListElement>(null);

  // A tap outside the portraits lets go of the tapped one. `pointerup`, because iPhones send no
  // `click` for a tap on plain page, and because a scroll ends in `pointercancel` instead.
  useEffect(() => {
    if (tapped === null) return;
    const onUp = (e: PointerEvent) => {
      const card = (e.target as Element).closest?.('.party__card');
      if (!card || !grid.current?.contains(card)) setTapped(null);
    };
    document.addEventListener('pointerup', onUp);
    return () => document.removeEventListener('pointerup', onUp);
  }, [tapped]);

  // Scrolling lets go of it as well. It takes a little distance, because a tap that stops a gliding
  // page can be followed by its last few pixels of scroll.
  useEffect(() => {
    if (tapped === null) return;
    const from = window.scrollY;
    const onScroll = () => {
      if (Math.abs(window.scrollY - from) > SCROLL_SLOP) setTapped(null);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [tapped]);

  // The same for a resting mouse: the grid is marked as scrolled, which turns the hover off in the
  // CSS, until the mouse really moves. Browsers also send a move when the page slides under a still
  // mouse, so the position is compared.
  useEffect(() => {
    let from = window.scrollY;
    let x = -1;
    let y = -1;
    const onScroll = () => {
      if (Math.abs(window.scrollY - from) > SCROLL_SLOP) grid.current?.setAttribute('data-scrolled', '');
    };
    const onMove = (e: PointerEvent) => {
      if (e.clientX === x && e.clientY === y) return;
      x = e.clientX;
      y = e.clientY;
      from = window.scrollY;
      grid.current?.removeAttribute('data-scrolled');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('pointermove', onMove);
    };
  }, []);

  // The portraits fade in a row at a time as they rise into view, and back out only if the guest
  // scrolls up past them. Rows that come into view together (a jump from the menu) follow one
  // another. The margin reaches far above the screen, so a jump straight past a row still shows it.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const rows: number[] = [];
        for (const { target, isIntersecting, boundingClientRect } of entries) {
          const item = target as HTMLElement;
          if (isIntersecting && boundingClientRect.bottom > 0) {
            if (!rows.includes(item.offsetTop)) rows.push(item.offsetTop);
            item.style.setProperty('--wait', `${rows.indexOf(item.offsetTop) * ROW_WAIT}s`);
          } else {
            item.style.removeProperty('--wait');
          }
          item.toggleAttribute('data-seen', isIntersecting);
        }
      },
      { rootMargin: '100000px 0px -12% 0px' },
    );
    for (const item of grid.current?.children ?? []) observer.observe(item);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="party" className="section party" aria-labelledby="party-title">
      <div className="party__layer party__layer--photo" aria-hidden="true">
        <Backdrop lit />
      </div>
      {/* A second copy of the photo, exactly over the first and masked to the top of the screen, lets
          the portraits dissolve before they reach the title. */}
      <div className="party__layer party__layer--veil" aria-hidden="true">
        <div className="party__pin">
          <div className="party__veil">
            <Backdrop />
          </div>
        </div>
      </div>
      {/* The title holds still too. Its track starts below the painted edge, so it arrives clear of it. */}
      <div className="party__layer party__layer--title">
        <div className="party__pin">
          <header className="info-head party__head">
            <h2 id="party-title" className="info-head__title">
              The Wedding Party
            </h2>
            <span className="info-rule" aria-hidden="true">
              <span className="info-rule__diamond" />
            </span>
          </header>
        </div>
      </div>
      <ul ref={grid} className="party__grid">
        {PARTY.map((member, i) => (
          <li key={i} className="party__item">
            <Portrait
              member={member}
              tapped={tapped === i}
              onTap={() => setTapped((current) => (current === i ? null : i))}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The photo; `lit` adds a brighter, sharp print that comes up from the foot as the section ends. */
function Backdrop({ lit = false }: { lit?: boolean }) {
  const photo = (
    <picture>
      <source type="image/avif" srcSet={resolveAsset('img/party-amaranth.avif')} />
      <img src={resolveAsset('img/party-amaranth.jpg')} alt="" loading="lazy" decoding="async" />
    </picture>
  );
  return (
    <div className="party__backdrop">
      {photo}
      {lit && <div className="party__light" />}
    </div>
  );
}

function Portrait({ member, tapped, onTap }: { member: PartyMember; tapped: boolean; onTap: () => void }) {
  const [failed, setFailed] = useState(false);
  const [balls, setBalls] = useState<DroppedBall[]>([]);
  const drop = (card: HTMLElement, at?: { clientX: number; clientY: number }) => {
    if (prefersReducedMotion()) return;
    const box = card.getBoundingClientRect();
    // From the keyboard there is no spot, so they come from the face.
    const x = at ? at.clientX - box.left : (box.width * member.face.x) / 100;
    const y = at ? at.clientY - box.top : (box.height * member.face.y) / 100;
    setBalls((current) => [...current, ...dropBalls(x, y, box.width, box.height)].slice(-MAX_BALLS));
  };
  // A touch counts on lifting, not on `click`, as in the menu (Layout): while the page is still
  // gliding from a flick, an iPhone sends no click. The click that may follow is then ignored.
  const press = useRef<{ id: number; x: number; y: number } | null>(null);
  const touchedAt = useRef(-Infinity);
  const onPointerDown = (e: ReactPointerEvent) => {
    press.current = e.pointerType === 'touch' ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null;
  };
  const onPointerUp = (e: ReactPointerEvent<HTMLElement>) => {
    const start = press.current;
    press.current = null;
    if (!start || start.id !== e.pointerId) return;
    if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > TAP_SLOP) return;
    touchedAt.current = performance.now();
    drop(e.currentTarget, e);
    onTap();
  };
  const onClick = (e: MouseEvent<HTMLElement>) => {
    if (performance.now() - touchedAt.current < TAP_CLICK_MS) return;
    drop(e.currentTarget, e.detail === 0 ? undefined : e);
    // Where hovering works it already shows the colour, so a mouse click must not hold it there.
    // Judged by the screen too, not the click alone: phones can report a tap's click as a mouse's.
    const mouse = (e.nativeEvent as PointerEvent).pointerType === 'mouse';
    if (mouse && window.matchMedia('(hover: hover)').matches) return;
    onTap();
  };
  return (
    <button
      type="button"
      className={tapped ? 'party__card party__card--tapped' : 'party__card'}
      aria-pressed={tapped}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        press.current = null;
      }}
      onClick={onClick}
    >
      <span
        className="party__photo"
        style={{ '--face-x': `${member.face.x}%`, '--face-y': `${member.face.y}%` } as CSSProperties}
      >
        {/* A photo that fails leaves a plain sepia tile, with the name still on it. */}
        {!failed && (
          <picture>
            <source type="image/avif" srcSet={srcSet(member, 'avif')} sizes={SIZES} />
            <source type="image/webp" srcSet={srcSet(member, 'webp')} sizes={SIZES} />
            <img
              src={photoUrl(member, 720, 'jpg')}
              srcSet={srcSet(member, 'jpg')}
              sizes={SIZES}
              alt=""
              width={720}
              height={900}
              loading="lazy"
              decoding="async"
              draggable={false}
              onError={() => setFailed(true)}
            />
          </picture>
        )}
        <span className="party__caption">
          <span className="party__name">{member.name}</span>
          <span className="sr-only">, </span>
          <span className="party__role">{member.title}</span>
        </span>
      </span>
      <span className="party__balls" aria-hidden="true">
        {balls.map((ball) => (
          <TennisBall
            key={ball.id}
            ball={ball}
            onDone={(id) => setBalls((current) => current.filter((b) => b.id !== id))}
          />
        ))}
      </span>
    </button>
  );
}

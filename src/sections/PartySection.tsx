import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { PARTY, type PartyMember } from '../config/party';
import { resolveAsset } from '../utils/asset';
import { cloudinaryUrl } from '../utils/cloudinary';

const backdrop = (width: number, ext: 'avif' | 'jpg') => resolveAsset(`img/party-callas-${width}.${ext}`);
const backdropSet = (ext: 'avif' | 'jpg') => `${backdrop(1000, ext)} 1000w, ${backdrop(1800, ext)} 1800w`;

const WIDTHS = [320, 480, 720];
const SIZES = '(max-width: 60rem) 45vw, 19rem';

/** Seconds between two rows that come into view at the same moment. */
const ROW_WAIT = 0.45;

/* Named formats and sRGB rather than `f_auto`, for iPhone Safari: see PolaroidGrid. */
type Format = 'avif' | 'webp' | 'jpg';
const photoUrl = (id: string, w: number, f: Format) =>
  cloudinaryUrl(id, { w, h: (w * 5) / 4, c: 'fill', g: 'auto', f, cs: 'srgb' });
const srcSet = (id: string, f: Format) => WIDTHS.map((w) => `${photoUrl(id, w, f)} ${w}w`).join(', ');

/**
 * The wedding party (src/config/party.ts): black-and-white portraits that scroll over a dark,
 * blurred photo of calla lilies. The photo and the title are sticky layers as tall as the
 * screen, so they hold still from when the section fills the screen until its last row, then leave
 * with it (`background-attachment: fixed` doesn't work on iPhones). The photo's vignette closes in
 * as the section arrives.
 *
 * A portrait eases into a faded-film colour and grows very slightly while the mouse or
 * keyboard focus is on it. On touch screens a tap does it, until a second tap, or a tap anywhere else.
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
      <div className="party__layer" aria-hidden="true">
        <Backdrop />
      </div>
      {/* The title holds still too, in front. A second copy of the photo behind it, exactly over the
          first and masked to the top of the screen, lets the portraits dissolve before they reach it. */}
      <div className="party__layer party__layer--front">
        <div className="party__pin">
          <div className="party__veil" aria-hidden="true">
            <Backdrop />
          </div>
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

function Backdrop() {
  return (
    <picture className="party__backdrop">
      <source type="image/avif" srcSet={backdropSet('avif')} sizes="100vw" />
      <img
        src={backdrop(1800, 'jpg')}
        srcSet={backdropSet('jpg')}
        sizes="100vw"
        alt=""
        loading="lazy"
        decoding="async"
      />
    </picture>
  );
}

function Portrait({ member, tapped, onTap }: { member: PartyMember; tapped: boolean; onTap: () => void }) {
  const [failed, setFailed] = useState(false);
  // The mouse already has hover, so a mouse click must not leave the portrait held in colour.
  const onClick = (e: MouseEvent<HTMLButtonElement>) => {
    if ((e.nativeEvent as PointerEvent).pointerType !== 'mouse') onTap();
  };
  return (
    <button
      type="button"
      className={tapped ? 'party__card party__card--tapped' : 'party__card'}
      aria-pressed={tapped}
      onClick={onClick}
    >
      <span className="party__photo">
        {/* A photo that fails leaves a plain sepia tile, with the name still on it. */}
        {!failed && (
          <picture>
            <source type="image/avif" srcSet={srcSet(member.photo, 'avif')} sizes={SIZES} />
            <source type="image/webp" srcSet={srcSet(member.photo, 'webp')} sizes={SIZES} />
            <img
              src={photoUrl(member.photo, 720, 'jpg')}
              srcSet={srcSet(member.photo, 'jpg')}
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
    </button>
  );
}

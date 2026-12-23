import { useState, type CSSProperties, type PointerEvent } from 'react';
import { cloudinaryUrl } from '../utils/cloudinary';

/** The couple's photos, square-cropped by Cloudinary around the people in them. */
const PHOTOS = [
  { id: 'debsite/couple_2', alt: 'The two of them laughing, walking hand in hand through a field of tall grass' },
  { id: 'debsite/couple_3', alt: 'The two of them smiling cheek to cheek, arms around each other, in an autumn field' },
  { id: 'debsite/couple_4', alt: 'The two of them leaping, arms and legs flung wide, on a rocky point above the sea' },
  { id: 'debsite/couple_5', alt: 'The two of them in each other’s arms, smiling face to face, beside a rocky path' },
] as const;

/** Raise by one and redeploy after replacing any of these photos in Cloudinary, so returning guests
 *  don't see the old ones from their browser's cache. */
const PHOTOS_VERSION = 2;

const WIDTHS = [320, 480, 720];
const SIZES = '(max-width: 56rem) 44vw, 15rem';

/*
 * Formats are named rather than left to `f_auto`: for iPhone Safari `f_auto` picks JPEG XL, and a
 * photo exported with Apple's wide-color profile (couple_3) then failed to show on iPhones. Every
 * photo is also converted to sRGB. The browser takes the first <source> it supports.
 */
type Format = 'avif' | 'webp' | 'jpg';
const photoUrl = (id: string, w: number, f: Format) =>
  cloudinaryUrl(id, { w, h: w, c: 'fill', g: 'auto', f, cs: 'srgb', v: PHOTOS_VERSION });
const srcSet = (id: string, f: Format) => WIDTHS.map((w) => `${photoUrl(id, w, f)} ${w}w`).join(', ');

/** Most a photo turns toward the pointer, in degrees. */
const MAX_TILT = 8;

/**
 * A two-by-two grid of the couple's photos beside the welcome letter, in a faded-film "polaroid"
 * finish with a soft shadow and no border. They fade in one after another while `shown` is true
 * (the letter has come in and they're in view) and back out, last first, when it turns false, and
 * lean toward the mouse while it rests on one. They aren't links. A photo that fails to load leaves
 * a plain sepia tile, so the grid keeps its shape.
 */
export function PolaroidGrid({ shown }: { shown: boolean }) {
  return (
    <div className={shown ? 'polaroids polaroids--shown' : 'polaroids'}>
      {PHOTOS.map((photo, i) => (
        <Polaroid key={photo.id} id={photo.id} alt={photo.alt} index={i} />
      ))}
    </div>
  );
}

function Polaroid({ id, alt, index }: { id: string; alt: string; index: number }) {
  // A photo that fails is retried once as a plain JPEG before the grid falls back to a sepia tile.
  const [attempt, setAttempt] = useState<'picture' | 'jpeg' | 'failed'>('picture');
  const onError = () => setAttempt((a) => (a === 'picture' ? 'jpeg' : 'failed'));

  // The tilt follows the pointer: CSS turns the photo only where hover is real and motion is welcome.
  const tilt = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - 0.5;
    const y = (e.clientY - box.top) / box.height - 0.5;
    e.currentTarget.style.setProperty('--ry', `${(x * 2 * MAX_TILT).toFixed(2)}deg`);
    e.currentTarget.style.setProperty('--rx', `${(-y * 2 * MAX_TILT).toFixed(2)}deg`);
  };
  const settle = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.removeProperty('--rx');
    e.currentTarget.style.removeProperty('--ry');
  };

  return (
    <figure className="polaroids__item" style={{ '--i': index } as CSSProperties}>
      <div className="polaroids__photo" onPointerMove={tilt} onPointerLeave={settle}>
        {attempt === 'picture' && (
          <picture>
            <source type="image/avif" srcSet={srcSet(id, 'avif')} sizes={SIZES} />
            <source type="image/webp" srcSet={srcSet(id, 'webp')} sizes={SIZES} />
            <img
              src={photoUrl(id, 720, 'jpg')}
              srcSet={srcSet(id, 'jpg')}
              sizes={SIZES}
              alt={alt}
              width={720}
              height={720}
              loading="lazy"
              decoding="async"
              draggable={false}
              onError={onError}
            />
          </picture>
        )}
        {attempt === 'jpeg' && (
          <img
            src={photoUrl(id, 720, 'jpg')}
            alt={alt}
            width={720}
            height={720}
            decoding="async"
            draggable={false}
            onError={onError}
          />
        )}
      </div>
    </figure>
  );
}

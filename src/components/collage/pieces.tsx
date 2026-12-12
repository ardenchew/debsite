import type { CSSProperties } from 'react';
import { resolveAsset } from '../../utils/asset';
import { cloudinaryUrl } from '../../utils/cloudinary';

/*
 * The collage's objects. The paper ones (the letterpress card, the ticket, the grass scrap) are
 * drawn here as SVG and CSS; the tray and the bouquet are cut-out photographs. Every color is a theme token or a mix of tokens, set through `style` because SVG
 * presentation attributes do not accept var(). Shapes that look hand-cut (the deckled card, the
 * torn grass scrap) come from a small seeded random generator,
 * so they are the same on every render.
 */

const PHOTO = 'debsite/couple_3';

/** A tiny seeded PRNG (mulberry32), for repeatable "hand-made" irregularity. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n: number) => n.toFixed(2);

/**
 * A rectangle whose edges wander inward by up to `depth`, every `step` units: a deckled or torn
 * edge. Returns an SVG path.
 */
function roughRect(w: number, h: number, seed: number, step: number, depth: number): string {
  const r = rng(seed);
  const pts: string[] = [];
  const jitter = () => r() * depth;
  for (let x = 0; x < w; x += step) pts.push(`${f(x)} ${f(jitter())}`);
  for (let y = 0; y < h; y += step) pts.push(`${f(w - jitter())} ${f(y)}`);
  for (let x = w; x > 0; x -= step) pts.push(`${f(x)} ${f(h - jitter())}`);
  for (let y = h; y > 0; y -= step) pts.push(`${f(jitter())} ${f(y)}`);
  return `M${pts.join('L')}Z`;
}

const mix = (a: string, pct: number, b: string) => `color-mix(in srgb, var(${a}) ${pct}%, var(${b}))`;
const fill = (color: string): CSSProperties => ({ fill: color });

/* ----------------------------------------------------------------------------------------------
 * Photographs, cut out and optimized for the dark ground: a Georgian silver tea tray and a calla-lily
 * and orchid bridal bouquet (sources in public/img/collage/SOURCES.md).
 * -------------------------------------------------------------------------------------------- */

/**
 * A cut-out photo as AVIF, then WebP; with `png`, a PNG is the last fallback for browsers that read
 * neither.
 */
function Cutout({
  name,
  width,
  height,
  png = false,
}: {
  name: string;
  width: number;
  height: number;
  png?: boolean;
}) {
  const src = (ext: string) => resolveAsset(`img/collage/${name}.${ext}`);
  return (
    <picture>
      <source srcSet={src('avif')} type="image/avif" />
      {png && <source srcSet={src('webp')} type="image/webp" />}
      <img
        className="collage__cutout"
        src={src(png ? 'png' : 'webp')}
        alt=""
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
      />
    </picture>
  );
}

/** A silver oval tea tray with two handles, seen from above and stood on end. */
export const SilverTray = () => <Cutout name="tray" width={858} height={1400} />;

/**
 * A bridal bouquet: pink calla lilies, magenta cymbidium orchids, pale green anthuriums and greenery,
 * with deep-red amaranthus trailing down and the stems tied in ivory silk ribbon.
 */
export const Bouquet = () => <Cutout name="bouquet-calla" width={560} height={665} png />;

/* ----------------------------------------------------------------------------------------------
 * The couple's photo on letterpress stock: a deckled edge, paper grain, a pressed inner line and a
 * debossed caption.
 * -------------------------------------------------------------------------------------------- */

const CARD_EDGE = roughRect(100, 125, 1009, 0.9, 0.85);

export function LetterpressPhoto() {
  return (
    <div className="collage__card">
      <svg className="collage__card-paper" viewBox="0 0 100 125" aria-hidden="true">
        <defs>
          <filter id="clg-grain" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="2.2" numOctaves="2" seed="4" result="noise" />
            <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0.32  0 0 0 0 0.26  0 0 0 0 0.16  0 0 0 -0.7 0.42" result="specks" />
            <feComposite in="specks" in2="SourceGraphic" operator="in" result="grain" />
            <feMerge>
              <feMergeNode in="SourceGraphic" />
              <feMergeNode in="grain" />
            </feMerge>
          </filter>
        </defs>
        <path d={CARD_EDGE} filter="url(#clg-grain)" style={fill('var(--color-paper)')} />
        {/* The pressed line: a shadowed groove with a lit lip just below it. */}
        <rect x="5.6" y="5.9" width="88.8" height="113.4" style={{ fill: 'none', stroke: 'var(--color-surface)', strokeWidth: 0.5, opacity: 0.9 }} />
        <rect x="5.4" y="5.5" width="88.8" height="113.4" style={{ fill: 'none', stroke: mix('--color-paper', 70, '--color-ink'), strokeWidth: 0.4, opacity: 0.55 }} />
      </svg>
      <div className="collage__card-photo">
        <img
          src={cloudinaryUrl(PHOTO, { w: 960, c: 'limit' })}
          alt="Devin lifting Debbie as she spreads her arms at sunset"
          loading="lazy"
          decoding="async"
          width={960}
          height={1440}
        />
      </div>
      <p className="collage__card-caption" aria-hidden="true">
        Newport &middot; MMXXVII
      </p>
    </div>
  );
}

/* ----------------------------------------------------------------------------------------------
 * A vintage Centre Court ticket with a perforated stub.
 * -------------------------------------------------------------------------------------------- */

/** A ticket outline with round notches cut from each corner, `w` by `h`, notch radius `n`. */
const ticketPath = (w: number, h: number, n: number) =>
  `M${n} 0H${w - n}A${n} ${n} 0 0 0 ${w} ${n}V${h - n}A${n} ${n} 0 0 0 ${w - n} ${h}H${n}A${n} ${n} 0 0 0 0 ${h - n}V${n}A${n} ${n} 0 0 0 ${n} 0Z`;

export function CentreCourtTicket() {
  const ink = 'var(--color-primary)';
  const brass = 'var(--color-accent)';
  return (
    <svg viewBox="0 0 220 100" aria-hidden="true" className="collage__ticket">
      <path d={ticketPath(220, 100, 7)} style={fill('var(--color-paper)')} />
      {/* Double rule inside the edge. */}
      <path d={ticketPath(206, 86, 5)} transform="translate(7 7)" style={{ fill: 'none', stroke: brass, strokeWidth: 0.9 }} />
      <path d={ticketPath(200, 80, 4)} transform="translate(10 10)" style={{ fill: 'none', stroke: brass, strokeWidth: 0.4 }} />
      {/* Perforation. */}
      <line x1="164" y1="9" x2="164" y2="91" style={{ stroke: mix('--color-paper', 55, '--color-ink'), strokeWidth: 1.6, strokeLinecap: 'round', strokeDasharray: '0.01 3.6' }} />
      <g className="collage__ticket-text" style={{ fill: ink }}>
        <text x="86" y="28" textAnchor="middle" className="collage__ticket-small" style={fill(brass)}>
          The Newport Casino
        </text>
        <text x="86" y="56" textAnchor="middle" className="collage__ticket-title">
          Centre Court
        </text>
        <text x="86" y="72" textAnchor="middle" className="collage__ticket-small">
          Admit One &middot; Match Day
        </text>
        <text x="86" y="84" textAnchor="middle" className="collage__ticket-tiny" style={fill(brass)}>
          IX &middot; X &middot; MMXXVII
        </text>
        <g transform="translate(192 50) rotate(-90)">
          <text x="0" y="-6" textAnchor="middle" className="collage__ticket-tiny">
            Row D
          </text>
          <text x="0" y="8" textAnchor="middle" className="collage__ticket-small">
            Seat 10
          </text>
        </g>
      </g>
    </svg>
  );
}

/* ----------------------------------------------------------------------------------------------
 * A torn scrap of paper printed with mown grass-court stripes and a chalk line.
 * -------------------------------------------------------------------------------------------- */

const SCRAP_EDGE = roughRect(160, 120, 77, 2.6, 2.4);

export function GrassScrap() {
  const light = mix('--color-grass', 80, '--color-paper');
  return (
    <svg viewBox="0 0 160 120" aria-hidden="true">
      <defs>
        <clipPath id="clg-scrap">
          <path d={SCRAP_EDGE} />
        </clipPath>
        <pattern id="clg-stripes" width="32" height="120" patternUnits="userSpaceOnUse" patternTransform="rotate(8)">
          <rect width="16" height="120" style={fill('var(--color-grass)')} />
          <rect x="16" width="16" height="120" style={fill(light)} />
        </pattern>
      </defs>
      {/* The torn fibers: a paler, slightly larger copy of the edge behind the print. */}
      <path d={SCRAP_EDGE} transform="translate(-1.2 -1) scale(1.015)" style={fill('var(--color-paper)')} />
      <g clipPath="url(#clg-scrap)">
        <rect width="160" height="120" style={fill('url(#clg-stripes)')} />
        <line x1="0" y1="92" x2="160" y2="84" style={{ stroke: 'var(--color-paper)', strokeWidth: 2.4, opacity: 0.85 }} />
        <line x1="122" y1="0" x2="128" y2="120" style={{ stroke: 'var(--color-paper)', strokeWidth: 1.6, opacity: 0.75 }} />
      </g>
    </svg>
  );
}

import type { CSSProperties } from 'react';
import { cloudinaryUrl } from '../../utils/cloudinary';

/*
 * The collage's paper objects, drawn here as SVG and CSS (no image files besides the couple's
 * photo). Every color is a theme token or a mix of tokens, set through `style` because SVG
 * presentation attributes do not accept var(). Shapes that look hand-cut (the deckled card, the
 * torn grass scrap, the bouquet's florets, the pearls) come from a small seeded random generator,
 * so they are the same on every render.
 */

const PHOTO = 'debsite/home_couple';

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
const stop = (color: string): CSSProperties => ({ stopColor: color });

/* ----------------------------------------------------------------------------------------------
 * Silver tray, from above: a beaded rim, a bevelled step and a polished well with a soft reflection.
 * -------------------------------------------------------------------------------------------- */

export function SilverTray() {
  const light = mix('--color-silver', 30, '--color-surface');
  const mid = 'var(--color-silver)';
  const dark = mix('--color-silver', 55, '--color-ink');
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <linearGradient id="clg-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={stop(light)} />
          <stop offset="0.28" style={stop(mid)} />
          <stop offset="0.5" style={stop(dark)} />
          <stop offset="0.68" style={stop(light)} />
          <stop offset="1" style={stop(dark)} />
        </linearGradient>
        <linearGradient id="clg-step" x1="1" y1="1" x2="0" y2="0">
          <stop offset="0" style={stop(light)} />
          <stop offset="0.45" style={stop(mid)} />
          <stop offset="1" style={stop(dark)} />
        </linearGradient>
        <radialGradient id="clg-well" cx="0.42" cy="0.38" r="0.7">
          <stop offset="0" style={stop(light)} />
          <stop offset="0.55" style={stop(mid)} />
          <stop offset="1" style={stop(mix('--color-silver', 75, '--color-ink'))} />
        </radialGradient>
        <linearGradient id="clg-sheen" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style={{ ...stop('var(--color-surface)'), stopOpacity: 0 }} />
          <stop offset="0.5" style={{ ...stop('var(--color-surface)'), stopOpacity: 0.75 }} />
          <stop offset="1" style={{ ...stop('var(--color-surface)'), stopOpacity: 0 }} />
        </linearGradient>
        <clipPath id="clg-well-clip">
          <circle cx="100" cy="100" r="79" />
        </clipPath>
      </defs>
      <circle cx="100" cy="100" r="99" style={fill('url(#clg-rim)')} />
      {/* Beading around the rim: round dots from a dashed stroke. */}
      <circle
        cx="100"
        cy="100"
        r="94"
        style={{ fill: 'none', stroke: light, strokeWidth: 3.2, strokeLinecap: 'round', strokeDasharray: '0.01 4.4' }}
      />
      <circle
        cx="100"
        cy="100"
        r="94"
        style={{ fill: 'none', stroke: dark, strokeWidth: 0.6, strokeDasharray: '0.01 4.4', strokeDashoffset: -0.9 }}
      />
      <circle cx="100" cy="100" r="88" style={fill('url(#clg-step)')} />
      <circle cx="100" cy="100" r="80" style={{ fill: 'none', stroke: dark, strokeWidth: 1.2 }} />
      <circle cx="100" cy="100" r="79" style={fill('url(#clg-well)')} />
      <g clipPath="url(#clg-well-clip)">
        {/* Window light across the polish. */}
        <rect x="40" y="-20" width="34" height="240" transform="rotate(-38 100 100)" style={fill('url(#clg-sheen)')} />
        <rect x="88" y="-20" width="10" height="240" transform="rotate(-38 100 100)" style={{ fill: 'url(#clg-sheen)', opacity: 0.6 }} />
      </g>
      {/* An engraved ring in the well. */}
      <circle cx="100" cy="100" r="62" style={{ fill: 'none', stroke: dark, strokeWidth: 0.5, opacity: 0.6 }} />
      <circle cx="100" cy="100.7" r="62" style={{ fill: 'none', stroke: light, strokeWidth: 0.5, opacity: 0.7 }} />
    </svg>
  );
}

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
          alt="Debbie and Devin, arm in arm"
          loading="lazy"
          decoding="async"
          width={960}
          height={520}
        />
      </div>
      <p className="collage__card-caption" aria-hidden="true">
        Newport &middot; MMXXVII
      </p>
    </div>
  );
}

/* ----------------------------------------------------------------------------------------------
 * A black-and-white photobooth strip. The placeholder frames are crops of the same photo.
 * -------------------------------------------------------------------------------------------- */

const BOOTH_FRAMES = [
  { origin: '50% 30%', zoom: 1.15 },
  { origin: '50% 14%', zoom: 1.9 },
  { origin: '50% 8%', zoom: 2.8 },
];

export function PhotoboothStrip() {
  const src = cloudinaryUrl(PHOTO, { w: 640, c: 'limit' });
  return (
    <div className="collage__strip" aria-hidden="true">
      {BOOTH_FRAMES.map((frame) => (
        <div key={frame.origin} className="collage__strip-frame">
          <img
            src={src}
            alt=""
            loading="lazy"
            decoding="async"
            style={{ transformOrigin: frame.origin, transform: `scale(${frame.zoom})` }}
          />
        </div>
      ))}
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

/* ----------------------------------------------------------------------------------------------
 * A vintage white tennis ball, felt and seams.
 * -------------------------------------------------------------------------------------------- */

export function TennisBall() {
  const shade = mix('--color-felt', 62, '--color-ink');
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <radialGradient id="clg-felt" cx="0.36" cy="0.32" r="0.75">
          <stop offset="0" style={stop(mix('--color-felt', 60, '--color-surface'))} />
          <stop offset="0.6" style={stop('var(--color-felt)')} />
          <stop offset="1" style={stop(shade)} />
        </radialGradient>
        <filter id="clg-fuzz" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="2.2" numOctaves="2" seed="9" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.1 0.7" result="specks" />
          <feComposite in="specks" in2="SourceGraphic" operator="in" result="fuzz" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="fuzz" />
          </feMerge>
        </filter>
        <clipPath id="clg-ball">
          <circle cx="50" cy="50" r="48" />
        </clipPath>
      </defs>
      <circle cx="50" cy="50" r="48" filter="url(#clg-fuzz)" style={fill('url(#clg-felt)')} />
      <g clipPath="url(#clg-ball)" style={{ fill: 'none', strokeLinecap: 'round' }}>
        <path d="M 6 22 C 36 34, 38 66, 8 80" style={{ stroke: shade, strokeWidth: 3.2, opacity: 0.55 }} />
        <path d="M 6.6 23.4 C 35 35, 37 65, 8.6 78.6" style={{ stroke: 'var(--color-surface)', strokeWidth: 1, opacity: 0.8 }} />
        <path d="M 94 20 C 64 34, 62 66, 92 80" style={{ stroke: shade, strokeWidth: 3.2, opacity: 0.55 }} />
        <path d="M 93.4 21.4 C 65 35, 63 65, 91.4 78.6" style={{ stroke: 'var(--color-surface)', strokeWidth: 1, opacity: 0.8 }} />
      </g>
    </svg>
  );
}

/* ----------------------------------------------------------------------------------------------
 * A strand of pearls, draped.
 * -------------------------------------------------------------------------------------------- */

/** Evenly spaced points along a quadratic curve, by arc length. */
function alongCurve(p0: number[], p1: number[], p2: number[], count: number): number[][] {
  const at = (t: number) => [0, 1].map((i) => (1 - t) ** 2 * p0[i] + 2 * (1 - t) * t * p1[i] + t * t * p2[i]);
  const samples = Array.from({ length: 401 }, (_, i) => at(i / 400));
  const lengths = [0];
  for (let i = 1; i < samples.length; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(samples[i][0] - samples[i - 1][0], samples[i][1] - samples[i - 1][1]));
  }
  const total = lengths[lengths.length - 1];
  return Array.from({ length: count }, (_, k) => {
    const want = (total * k) / (count - 1);
    const i = lengths.findIndex((l) => l >= want);
    return samples[Math.max(0, i)];
  });
}

const PEARLS = alongCurve([6, 14], [96, 118], [194, 22], 21);

export function PearlStrand() {
  return (
    <svg viewBox="0 0 200 80" aria-hidden="true">
      <defs>
        <radialGradient id="clg-pearl" cx="0.36" cy="0.32" r="0.7">
          <stop offset="0" style={stop('var(--color-surface)')} />
          <stop offset="0.45" style={stop('var(--color-paper)')} />
          <stop offset="0.85" style={stop(mix('--color-paper', 70, '--color-silver'))} />
          <stop offset="1" style={stop(mix('--color-silver', 70, '--color-ink'))} />
        </radialGradient>
      </defs>
      {PEARLS.map(([x, y], i) => (
        <circle key={i} cx={f(x)} cy={f(y)} r="4.6" style={fill('url(#clg-pearl)')} />
      ))}
    </svg>
  );
}

/* ----------------------------------------------------------------------------------------------
 * A small bouquet: hydrangea, white garden roses and leaves, tied with an ivory ribbon.
 * -------------------------------------------------------------------------------------------- */

/** Florets for a hydrangea head, on a sunflower spiral with a little wobble. */
function hydrangea(cx: number, cy: number, radius: number, count: number, seed: number) {
  const r = rng(seed);
  return Array.from({ length: count }, (_, i) => {
    const d = radius * Math.sqrt((i + 0.5) / count) + (r() - 0.5) * 2.5;
    const a = i * 2.39996 + r() * 0.3;
    return {
      x: cx + Math.cos(a) * d,
      y: cy + Math.sin(a) * d * 0.92,
      size: 10 + r() * 3.5,
      turn: r() * 90,
      tone: Math.floor(r() * 3),
    };
  });
}

const HYDRANGEAS = [...hydrangea(70, 66, 38, 72, 3), ...hydrangea(136, 58, 30, 48, 8)];
const FLORET_TONES = [
  mix('--color-secondary', 70, '--color-surface'),
  mix('--color-secondary', 45, '--color-surface'),
  'var(--color-secondary)',
];

const LEAVES = [
  { x: 28, y: 100, turn: 200 },
  { x: 40, y: 40, turn: 235 },
  { x: 168, y: 82, turn: -25 },
  { x: 160, y: 34, turn: -60 },
  { x: 118, y: 116, turn: 40 },
  { x: 74, y: 120, turn: 135 },
];

const ROSES = [
  { x: 104, y: 94, r: 19 },
  { x: 48, y: 108, r: 14 },
  { x: 156, y: 102, r: 13 },
];

const STEMS = [
  [70, 70, 96],
  [136, 62, 108],
  [104, 94, 102],
  [48, 108, 92],
  [156, 102, 112],
  [86, 90, 99],
  [122, 84, 105],
];

function Rose({ x, y, r }: { x: number; y: number; r: number }) {
  const edge = { fill: 'none', stroke: mix('--color-paper', 62, '--color-ink'), strokeWidth: 0.8, strokeLinecap: 'round' as const, opacity: 0.7 };
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} style={fill('url(#clg-rose)')} />
      <path d={`M ${-r * 0.82} ${r * 0.1} A ${r * 0.8} ${r * 0.8} 0 0 1 ${r * 0.55} ${-r * 0.62}`} style={edge} />
      <path d={`M ${r * 0.8} ${-r * 0.05} A ${r * 0.78} ${r * 0.78} 0 0 1 ${-r * 0.45} ${r * 0.7}`} style={edge} />
      <path d={`M ${-r * 0.5} ${-r * 0.2} A ${r * 0.48} ${r * 0.48} 0 0 1 ${r * 0.42} ${r * 0.2}`} style={edge} />
      <path d={`M ${r * 0.3} ${r * 0.35} A ${r * 0.35} ${r * 0.35} 0 0 1 ${-r * 0.3} ${-r * 0.1}`} style={edge} />
      <path d={`M ${-r * 0.12} ${-r * 0.12} a ${r * 0.14} ${r * 0.14} 0 1 1 ${r * 0.2} ${r * 0.12}`} style={edge} />
    </g>
  );
}

export function Bouquet() {
  const green = 'var(--color-grass)';
  const greenLight = mix('--color-grass', 70, '--color-paper');
  const ribbon = 'var(--color-paper)';
  const ribbonShade = mix('--color-paper', 75, '--color-silver');
  return (
    <svg viewBox="0 0 200 220" aria-hidden="true">
      <defs>
        <radialGradient id="clg-rose" cx="0.45" cy="0.4" r="0.65">
          <stop offset="0" style={stop('var(--color-surface)')} />
          <stop offset="0.7" style={stop('var(--color-paper)')} />
          <stop offset="1" style={stop(mix('--color-paper', 80, '--color-silver'))} />
        </radialGradient>
        <linearGradient id="clg-leaf" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style={stop(green)} />
          <stop offset="1" style={stop(greenLight)} />
        </linearGradient>
        <symbol id="clg-floret" viewBox="-6 -6 12 12" overflow="visible">
          <ellipse cx="0" cy="-2.6" rx="1.9" ry="2.6" />
          <ellipse cx="2.6" cy="0" rx="2.6" ry="1.9" />
          <ellipse cx="0" cy="2.6" rx="1.9" ry="2.6" />
          <ellipse cx="-2.6" cy="0" rx="2.6" ry="1.9" />
          <circle r="0.8" style={fill('var(--color-surface)')} />
        </symbol>
      </defs>
      {/* Stems, gathered under the ribbon. */}
      <g style={{ fill: 'none', stroke: green, strokeWidth: 2.2, strokeLinecap: 'round' }}>
        {STEMS.map(([x, y, end]) => (
          <path key={`${x}-${y}`} d={`M ${x} ${y} Q ${(x + end) / 2} 150 ${end} 216`} />
        ))}
      </g>
      {LEAVES.map((leaf) => (
        <g key={`${leaf.x}-${leaf.y}`} transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.turn})`}>
          <path d="M0 0 C 9 -8, 25 -8, 34 0 C 25 8, 9 8, 0 0 Z" style={fill('url(#clg-leaf)')} />
          <path d="M1 0 L 31 0" style={{ stroke: greenLight, strokeWidth: 0.6, opacity: 0.8 }} />
        </g>
      ))}
      {HYDRANGEAS.map((fl, i) => (
        <use
          key={i}
          href="#clg-floret"
          x={f(fl.x - fl.size / 2)}
          y={f(fl.y - fl.size / 2)}
          width={f(fl.size)}
          height={f(fl.size)}
          transform={`rotate(${f(fl.turn)} ${f(fl.x)} ${f(fl.y)})`}
          style={fill(FLORET_TONES[fl.tone])}
        />
      ))}
      {ROSES.map((rose) => (
        <Rose key={`${rose.x}-${rose.y}`} {...rose} />
      ))}
      {/* The ribbon: a wrap, a bow and two tails. */}
      <g>
        <path d="M 88 196 Q 80 214 72 220 L 80 220 Q 90 210 94 198 Z" style={fill(ribbonShade)} />
        <path d="M 108 196 Q 120 212 132 218 L 124 220 Q 112 212 102 198 Z" style={fill(ribbonShade)} />
        <path d="M 99 184 C 82 168, 70 176, 74 186 C 78 196, 92 192, 99 186 Z" style={fill(ribbon)} />
        <path d="M 101 184 C 118 168, 130 176, 126 186 C 122 196, 108 192, 101 186 Z" style={fill(ribbon)} />
        <rect x="88" y="178" width="24" height="12" rx="2" style={fill(ribbon)} />
        <ellipse cx="100" cy="185" rx="4.5" ry="5.5" style={fill(ribbonShade)} />
      </g>
    </svg>
  );
}

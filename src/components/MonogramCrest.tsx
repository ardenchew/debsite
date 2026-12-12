import { useId } from 'react';

/**
 * The couple's monogram: two D's interlaced on a diagonal, the second set lower and to the right
 * and cut through the first so they read as woven, inside an oval baroque cartouche of scrolls
 * and leaves. Drawn in SVG so it takes the theme: the frame strokes in `currentColor`, the letters
 * in the script face of the names at the top of the page (the font is set on the svg in CSS, so the mask's letter matches). The left
 * half of the frame is drawn once and mirrored, so it stays symmetric.
 */
export function MonogramCrest({ className }: { className?: string }) {
  const id = useId();
  const half = `${id}-half`;
  const weave = `${id}-weave`;
  return (
    <svg className={className} viewBox="0 0 120 140" width="120" height="140" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeLinecap="round">
        {/* The oval: a strong outer line and a fine inner one. */}
        <ellipse cx="60" cy="70" rx="37" ry="49" strokeWidth="1.5" />
        <ellipse cx="60" cy="70" rx="33.5" ry="45.5" strokeWidth="0.75" />
        <g id={half}>
          {/* A C-scroll at the waist, curling in at both ends. */}
          <path strokeWidth="1.1" d="M24.5 52 C15 56 12.5 64 16.5 70 C12.5 76 15 84 24.5 88" />
          <path strokeWidth="0.9" d="M16.5 70 C13.5 68.5 10.5 70.5 11.5 73 C12.5 75 15.5 74.5 15.5 72.5" />
          <path strokeWidth="0.95" d="M24.5 52 C22 50 19 51 19.5 53.5" />
          <path strokeWidth="0.95" d="M24.5 88 C22 90 19 89 19.5 86.5" />
          {/* Acanthus leaves above and below the scroll, sweeping round the oval. */}
          <path strokeWidth="1" d="M33 27 C25 31 20 39 21.5 47 C24.5 41.5 28.5 37.5 35 34.5" />
          <path strokeWidth="0.85" d="M27.5 33 C25 37 24 40.5 24.5 43.5" />
          <path strokeWidth="1" d="M33 113 C25 109 20 101 21.5 93 C24.5 98.5 28.5 102.5 35 105.5" />
          <path strokeWidth="0.85" d="M27.5 107 C25 103 24 99.5 24.5 96.5" />
          {/* Scrolls either side of the crown and of the foot. */}
          <path strokeWidth="1" d="M60 21.5 C53 19 46.5 20 44 24 C42 27.5 45 30 47.5 28.5" />
          <path strokeWidth="1" d="M60 119 C53 121.5 46.5 120.5 44 116.5 C42 113 45 110.5 47.5 112" />
        </g>
        <use href={`#${half}`} transform="matrix(-1 0 0 1 120 0)" />
      </g>
      <g fill="currentColor">
        {/* Crown: a small fleuron with a bead; foot: a drop. */}
        <path d="M60 9.5 C56.5 13.5 56.5 18 60 21 C63.5 18 63.5 13.5 60 9.5 Z" />
        <circle cx="60" cy="6.5" r="1.4" />
        <circle cx="52" cy="15.5" r="1" />
        <circle cx="68" cy="15.5" r="1" />
        <path d="M60 131 C57 127.5 57 124 60 120.5 C63 124 63 127.5 60 131 Z" />
        <circle cx="11.5" cy="70" r="1" />
        <circle cx="108.5" cy="70" r="1" />
      </g>
      <mask id={weave} maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="140">
        <rect width="120" height="140" fill="#fff" />
        {/* Mask luminance, not page colours: white keeps, black cuts. The second D, thickened: where
            it crosses, the first D is cut away around it. */}
        <text x="67" y="98" fontSize="60" textAnchor="middle" stroke="#000" strokeWidth="5" strokeLinejoin="round">
          D
        </text>
      </mask>
      <g className="monogram-crest__letters" fontSize="60" textAnchor="middle">
        <text x="53" y="84" mask={`url(#${weave})`}>
          D
        </text>
        <text x="67" y="98">D</text>
      </g>
    </svg>
  );
}

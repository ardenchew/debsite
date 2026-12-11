/**
 * Ornaments for the sign-in card's Victorian frame, drawn in SVG so they take the theme's colors:
 * strokes use `currentColor` (set to --color-accent in CSS) and the `.ornament-fill` shapes, which
 * hide the card's straight rules where an ornament takes over, use --color-surface.
 *
 * The geometry matches the card's CSS: notched corners of radius 16px, an outer rule 4px in
 * (1.5px wide) and an inner rule 10px in (1px wide).
 */

/** One notched corner with a leaf and two scrolls, drawn for the top-left; CSS mirrors it. */
export function FrameCorner({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 56 56" width="56" height="56" aria-hidden="true">
      <rect className="ornament-fill" x="0" y="0" width="48" height="48" />
      <g fill="none" stroke="currentColor" strokeLinecap="round">
        <path strokeWidth="1.5" d="M4.75 50 V19.4 A20 20 0 0 0 19.4 4.75 H50" />
        <path strokeWidth="1" d="M10.5 50 V23.8 A26 26 0 0 0 23.8 10.5 H50" />
        <path strokeWidth="1.1" d="M32 32 C38 30 44 26 48 28 C52 30 50 35 46.5 34" />
        <path strokeWidth="1.1" d="M32 32 C30 38 26 44 28 48 C30 52 35 50 34 46.5" />
      </g>
      <path fill="currentColor" d="M22 22 C27 23 31 27 32 32 C27 31 23 27 22 22 Z" />
      <circle fill="currentColor" cx="38.5" cy="38.5" r="1.4" />
      <path fill="currentColor" d="M40 28.5 Q43 23.5 48 23.5 Q45 28 40 28.5 Z" />
      <path fill="currentColor" d="M28.5 40 Q23.5 43 23.5 48 Q28 45 28.5 40 Z" />
    </svg>
  );
}

/**
 * The arched crest that rises from the middle of the card's top edge (or, flipped, its bottom
 * edge), carrying the card's two rules over the arch. Its emblem is drawn upright either way.
 */
export function FrameCrest({ className, emblem, flip = false }: { className?: string; emblem: 'rings' | 'tennis-ball'; flip?: boolean }) {
  return (
    <svg className={className} viewBox="0 0 120 44" width="120" height="44" aria-hidden="true">
      <g transform={flip ? 'matrix(1 0 0 -1 0 44)' : undefined}>
        <path className="ornament-fill" d="M0 44 V24 C26 24 36 2 60 2 C84 2 94 24 120 24 V44 Z" />
        <g fill="none" stroke="currentColor" strokeLinecap="round">
          <path strokeWidth="1.5" d="M0 28.75 H8 C30 28.75 38 6 60 6 C82 6 90 28.75 112 28.75 H120" />
          <path strokeWidth="1" d="M0 34.5 H14 C34 34.5 42 12 60 12 C78 12 86 34.5 106 34.5 H120" />
          {/* Laurel sprigs either side of the emblem. */}
          <path strokeWidth="1" d="M30 31 Q38 24 46 23" />
          <path strokeWidth="1" d="M90 31 Q82 24 74 23" />
        </g>
        <g fill="currentColor">
          <path d="M36 27.5 q-1 -4.5 3 -5.5 q0.5 4 -3 5.5 Z" />
          <path d="M41 25 q-0.5 -4.5 3.5 -5 q0 4 -3.5 5 Z" />
          <path d="M84 27.5 q1 -4.5 -3 -5.5 q-0.5 4 3 5.5 Z" />
          <path d="M79 25 q0.5 -4.5 -3.5 -5 q0 4 3.5 5 Z" />
        </g>
      </g>
      {emblem === 'rings' ? (
        <g fill="none" stroke="currentColor" strokeWidth="1.3">
          <circle cx="55.5" cy={flip ? 21 : 23} r="5.5" />
          <circle cx="64.5" cy={flip ? 21 : 23} r="5.5" />
        </g>
      ) : (
        // A tennis ball in outline, kept faint: its two seams curve in from either side.
        <g className="frame-emblem" fill="none" stroke="currentColor" strokeWidth="0.9" opacity="0.75" transform={`translate(0 ${flip ? 0 : 2})`}>
          <circle cx="60" cy="21" r="5.5" />
          <path d="M56.2 17 Q59.2 21 56.2 25" />
          <path d="M63.8 17 Q60.8 21 63.8 25" />
        </g>
      )}
    </svg>
  );
}

/** A fleuron divider: two fine rules meeting at a small diamond. */
export function FrameDivider({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 140 12" width="140" height="12" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round">
        <path d="M4 6 H54" />
        <path d="M86 6 H136" />
        <path d="M54 6 C58 2 62 2 64 6 M76 6 C78 2 82 2 86 6" />
      </g>
      <path fill="currentColor" d="M70 1.5 L74.5 6 L70 10.5 L65.5 6 Z" />
      <circle fill="currentColor" cx="4" cy="6" r="1.2" />
      <circle fill="currentColor" cx="136" cy="6" r="1.2" />
    </svg>
  );
}

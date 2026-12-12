import { useRef, type CSSProperties, type ReactNode } from 'react';
import { useScrollAssembly } from '../../hooks/useScrollAssembly';
import { Bouquet, CentreCourtTicket, GrassScrap, LetterpressPhoto, SilverTray } from './pieces';

/**
 * Where each piece rests and how it arrives. Positions and widths are percentages of the collage's
 * box, so the whole composition scales with it.
 *
 * - `x`, `y`, `w`: resting left, top and width (%).
 * - `r`: resting rotation (deg). `dr`: extra turn while arriving.
 * - `dx`, `dy`: where it starts, as an offset from its rest (CSS lengths).
 * - `from`, `to`: the stretch of the assembly progress (0 to 1) over which it moves in.
 * - `lift`: how high it sits in the stack, for the length of its shadow.
 */
interface Placement {
  x: number;
  y: number;
  w: number;
  r: number;
  dr: number;
  dx: string;
  dy: string;
  from: number;
  to: number;
  lift: number;
}

/**
 * Bottom to top. The tray, the photo and the ticket share the center line; the grass scrap (upper
 * right) and the bouquet (lower left) balance each other across it. Each piece arrives from just
 * beside its rest, a couple of rem away and a few degrees off, so the collage settles into place
 * rather than flying in.
 */
const PIECES: { key: string; place: Placement; art: ReactNode }[] = [
  {
    key: 'grass',
    place: { x: 50, y: 3, w: 44, r: 5, dr: 4, dx: '1rem', dy: '-1.25rem', from: 0, to: 0.45, lift: 0.3 },
    art: <GrassScrap />,
  },
  {
    key: 'tray',
    place: { x: 22, y: 7, w: 56, r: 0, dr: -3, dx: '0rem', dy: '2rem', from: 0.08, to: 0.55, lift: 0.6 },
    art: <SilverTray />,
  },
  {
    key: 'bouquet',
    place: { x: -2, y: 39, w: 43, r: -8, dr: -4, dx: '-1.5rem', dy: '1rem', from: 0.25, to: 0.75, lift: 1.4 },
    art: <Bouquet />,
  },
  {
    key: 'photo',
    place: { x: 29, y: 21, w: 42, r: 2, dr: 4, dx: '0rem', dy: '-1.5rem', from: 0.35, to: 0.85, lift: 1.2 },
    art: <LetterpressPhoto />,
  },
  {
    key: 'ticket',
    place: { x: 27, y: 79, w: 46, r: -2, dr: -4, dx: '0rem', dy: '1.75rem', from: 0.5, to: 1, lift: 1.6 },
    art: <CentreCourtTicket />,
  },
];

const placementStyle = (p: Placement, layer: number): CSSProperties =>
  ({
    '--x': `${p.x}%`,
    '--y': `${p.y}%`,
    '--w': `${p.w}%`,
    '--r': `${p.r}deg`,
    '--dr': `${p.dr}deg`,
    '--dx': p.dx,
    '--dy': p.dy,
    '--from': p.from,
    '--span': p.to - p.from,
    '--lift': p.lift,
    zIndex: layer,
  }) as CSSProperties;

/**
 * A still life on the welcome section's dark ground: a silver tray stood on end, the couple's photo
 * on letterpress stock, a Centre Court ticket, a calla-lily and orchid bouquet and a scrap of grass-court
 * paper. The first time it scrolls into view the pieces fade in one after another, each easing the
 * last short way into place, and then they stay put.
 *
 * The motion is all CSS (`.collage__piece` in index.css), driven by the `--p` that
 * `useScrollAssembly` writes on the box. With reduced motion it is shown finished and still.
 */
export function Collage() {
  const ref = useRef<HTMLDivElement>(null);
  useScrollAssembly(ref);
  return (
    <div ref={ref} className="collage">
      {PIECES.map(({ key, place, art }, i) => (
        <div key={key} className={`collage__piece collage__piece--${key}`} style={placementStyle(place, i + 1)}>
          {art}
        </div>
      ))}
    </div>
  );
}

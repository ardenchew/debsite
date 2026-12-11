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

/** Bottom to top. */
const PIECES: { key: string; place: Placement; art: ReactNode }[] = [
  {
    key: 'grass',
    place: { x: 2, y: 3, w: 50, r: -8, dr: -18, dx: '-55vw', dy: '-8vh', from: 0, to: 0.5, lift: 0.3 },
    art: <GrassScrap />,
  },
  {
    key: 'tray',
    place: { x: 22, y: 6, w: 56, r: -4, dr: 12, dx: '6vw', dy: '45vh', from: 0.05, to: 0.6, lift: 0.6 },
    art: <SilverTray />,
  },
  {
    key: 'bouquet',
    place: { x: -3, y: 42, w: 43, r: -30, dr: 30, dx: '-45vw', dy: '25vh', from: 0.2, to: 0.75, lift: 1.4 },
    art: <Bouquet />,
  },
  {
    key: 'photo',
    place: { x: 31, y: 17, w: 42, r: 4, dr: 22, dx: '45vw', dy: '-22vh', from: 0.3, to: 0.85, lift: 1.2 },
    art: <LetterpressPhoto />,
  },
  {
    key: 'ticket',
    place: { x: 52, y: 73, w: 44, r: -10, dr: -34, dx: '40vw', dy: '28vh', from: 0.42, to: 1, lift: 1.6 },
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
 * on letterpress stock, a Centre Court ticket, a dried wildflower bouquet and a scrap of grass-court
 * paper. The first time it scrolls into view the pieces drift in from all sides and settle in
 * layers, and then they stay put.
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

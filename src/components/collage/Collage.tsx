import { useRef, type CSSProperties, type ReactNode } from 'react';
import { useScrollAssembly } from '../../hooks/useScrollAssembly';
import {
  Bouquet,
  CentreCourtTicket,
  GrassScrap,
  LetterpressPhoto,
  PearlStrand,
  PhotoboothStrip,
  SilverTray,
  TennisBall,
} from './pieces';

/**
 * Where each piece rests and how it arrives. Positions and widths are percentages of the collage's
 * box, so the whole composition scales with it.
 *
 * - `x`, `y`, `w`: resting left, top and width (%).
 * - `r`: resting rotation (deg). `dr`: extra turn while arriving.
 * - `dx`, `dy`: where it starts, as an offset from its rest (CSS lengths).
 * - `from`, `to`: the stretch of the assembly progress (0 to 1) over which it moves in.
 * - `depth`: parallax strength once settled (higher drifts more, so it reads as nearer).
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
  depth: number;
}

const PIECES: { key: string; place: Placement; art: ReactNode }[] = [
  {
    key: 'grass',
    place: { x: 0, y: 2, w: 58, r: -7, dr: -18, dx: '-55vw', dy: '-8vh', from: 0, to: 0.45, depth: 0.3 },
    art: <GrassScrap />,
  },
  {
    key: 'tray',
    place: { x: 18, y: 24, w: 78, r: -4, dr: 14, dx: '6vw', dy: '45vh', from: 0.04, to: 0.55, depth: 0.5 },
    art: <SilverTray />,
  },
  {
    key: 'strip',
    place: { x: 6, y: 8, w: 17, r: -9, dr: -26, dx: '-40vw', dy: '-26vh', from: 0.14, to: 0.64, depth: 1 },
    art: <PhotoboothStrip />,
  },
  {
    key: 'photo',
    place: { x: 30, y: 15, w: 46, r: 4, dr: 22, dx: '45vw', dy: '-22vh', from: 0.22, to: 0.72, depth: 1.25 },
    art: <LetterpressPhoto />,
  },
  {
    key: 'pearls',
    place: { x: 30, y: 84, w: 40, r: -4, dr: 10, dx: '-6vw', dy: '40vh', from: 0.38, to: 0.86, depth: 1.35 },
    art: <PearlStrand />,
  },
  {
    key: 'ticket',
    place: { x: 54, y: 72, w: 44, r: -11, dr: -34, dx: '40vw', dy: '28vh', from: 0.3, to: 0.8, depth: 1.6 },
    art: <CentreCourtTicket />,
  },
  {
    key: 'bouquet',
    place: { x: -3, y: 57, w: 44, r: 26, dr: 40, dx: '-45vw', dy: '30vh', from: 0.42, to: 0.92, depth: 1.9 },
    art: <Bouquet />,
  },
  {
    key: 'ball',
    place: { x: 79, y: 9, w: 15, r: 18, dr: -340, dx: '38vw', dy: '-30vh', from: 0.5, to: 1, depth: 2.3 },
    art: <TennisBall />,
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
    '--depth': p.depth,
    zIndex: layer,
  }) as CSSProperties;

/**
 * A scrapbook still life on the welcome section's dark ground: a silver tray, the couple's photo on
 * letterpress stock, a photobooth strip, a Centre Court ticket, pearls, a small bouquet, a scrap of
 * grass-court paper and a tennis ball. As it scrolls into view the pieces drift in from all sides
 * and settle in layers; once settled, nearer pieces drift a little more than farther ones.
 *
 * The motion is all CSS (`.collage__piece` in index.css), driven by the `--p` and `--c` that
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

/** One dropped ball: its size, and its whole fall worked out in advance as keyframes. */
export interface DroppedBall {
  id: number;
  size: number;
  delay: number;
  duration: number;
  frames: Keyframe[];
}

/** Gentler than real gravity (px/s²), so the balls float down a little. */
const GRAVITY = 1300;
/** How much speed the one bounce keeps, and the least it sends a ball back up with (px/s). */
const BOUNCE = 0.42;
const MIN_BOUNCE = 150;
/** After the bounce a ball falls this far past the edge (px), fading as it goes. */
const FALL_PAST = 34;
const STEP = 1 / 60;

let nextId = 0;
const between = (min: number, max: number) => min + Math.random() * (max - min);

/** Two or three balls let go at (x, y) in a portrait this wide and tall (px), to bounce once on its foot. */
export function dropBalls(x: number, y: number, width: number, height: number): DroppedBall[] {
  const count = Math.random() < 0.5 ? 2 : 3;
  const base = Math.min(15, Math.max(9.5, width * 0.05)); // smaller on a phone's small portraits
  return Array.from({ length: count }, (_, i) => {
    const size = base * between(0.9, 1.1);
    // Spread to either side, so they never fall on top of each other.
    const vx = (i - (count - 1) / 2) * between(45, 65) + between(-10, 10);
    const land = height - size;
    let left = x - size / 2;
    let top = Math.min(y - size / 2, land);
    let vy = -between(120, 190); // a small toss first
    let turn = 0;
    let bounced = false;
    const frames: Keyframe[] = [];
    while (top < land + FALL_PAST) {
      const past = bounced ? Math.max(0, top - land) / FALL_PAST : 0;
      frames.push({ transform: `translate(${left}px, ${top}px) rotate(${turn}deg)`, opacity: 1 - past });
      vy += GRAVITY * STEP;
      left += vx * STEP;
      top += vy * STEP;
      turn += vx * 4 * STEP;
      if (!bounced && top >= land) {
        bounced = true;
        top = land;
        vy = -Math.max(MIN_BOUNCE, vy * BOUNCE);
      }
    }
    frames.push({ transform: `translate(${left}px, ${top}px) rotate(${turn}deg)`, opacity: 0 });
    return { id: nextId++, size, delay: i * 70, duration: (frames.length - 1) * STEP * 1000, frames };
  });
}

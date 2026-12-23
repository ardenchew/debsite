import { useLayoutEffect, useRef } from 'react';
import type { DroppedBall } from '../utils/tennisBalls';

/** A small tennis ball, the menu marker's shape, that plays its fall once and then reports it is done. */
export function TennisBall({ ball, onDone }: { ball: DroppedBall; onDone: (id: number) => void }) {
  const svg = useRef<SVGSVGElement>(null);
  const done = useRef(onDone);
  useLayoutEffect(() => {
    done.current = onDone;
  });
  useLayoutEffect(() => {
    const fall = svg.current?.animate(ball.frames, {
      duration: ball.duration,
      delay: ball.delay,
      fill: 'both',
    });
    if (!fall) return;
    fall.onfinish = () => done.current(ball.id);
    return () => fall.cancel();
  }, [ball]);
  return (
    <svg ref={svg} className="party__ball" viewBox="0 0 10 10" width={ball.size} height={ball.size}>
      <circle cx="5" cy="5" r="4.8" fill="currentColor" />
      <path className="party__ball-seam" d="M2 1.7 Q4.4 5 2 8.3 M8 1.7 Q5.6 5 8 8.3" />
    </svg>
  );
}

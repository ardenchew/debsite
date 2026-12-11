import { useEffect, type RefObject } from 'react';

/** How fast the drawn progress catches up with the scroll: the time constant of an exponential ease. */
const FOLLOW_MS = 110;
/** Close enough to stop animating. */
const EPSILON = 0.0005;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * Drives a scroll-assembled element by writing two custom properties on it, which its CSS turns into
 * transforms and opacity (nothing else changes, so the browser never re-lays out the page):
 *
 * - `--p`, assembly progress, 0 to 1: 0 while the element's top is still near the bottom of the
 *   screen, 1 once the element sits centered in the screen (or near the top, if it is taller).
 * - `--c`, where its middle is against the screen's middle, -1 to 1 (above to below), for parallax.
 *
 * The values follow the scroll with a short ease, so a flick of the wheel still glides. The element's
 * position is measured only on resize, and each frame just reads `scrollY`, so there are no layout
 * reads while scrolling. Nothing runs while the element is far off screen.
 *
 * With reduced motion the hook does nothing, and the CSS defaults (`--p: 1; --c: 0`) show the
 * finished piece.
 */
export function useScrollAssembly(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

    let top = 0;
    let height = 0;
    let vh = window.innerHeight;
    let current = { p: 0, c: 0 };
    let frame = 0;
    let last = 0;
    let near = false;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      top = rect.top + window.scrollY;
      height = rect.height;
      vh = window.innerHeight;
    };

    const target = () => {
      const y = top - window.scrollY; // the element's top, in the viewport
      const start = vh * 0.95;
      const end = Math.max(vh * 0.08, (vh - height) / 2);
      return {
        p: clamp((start - y) / Math.max(1, start - end), 0, 1),
        c: clamp((y + height / 2 - vh / 2) / vh, -1, 1),
      };
    };

    const write = () => {
      el.style.setProperty('--p', current.p.toFixed(4));
      el.style.setProperty('--c', current.c.toFixed(4));
    };

    const tick = (now: number) => {
      frame = 0;
      const goal = target();
      const dt = last ? Math.min(64, now - last) : 16;
      last = now;
      const k = 1 - Math.exp(-dt / FOLLOW_MS);
      current = { p: current.p + (goal.p - current.p) * k, c: current.c + (goal.c - current.c) * k };
      const settled = Math.abs(goal.p - current.p) < EPSILON && Math.abs(goal.c - current.c) < EPSILON;
      if (settled) current = goal;
      write();
      if (!settled) frame = requestAnimationFrame(tick);
      else last = 0;
    };

    const kick = () => {
      if (near && !frame) frame = requestAnimationFrame(tick);
    };

    const onResize = () => {
      measure();
      kick();
    };

    const resizes = new ResizeObserver(onResize);
    const visibility = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        if (near) onResize();
      },
      { rootMargin: '50% 0px' },
    );

    const start = () => {
      measure();
      current = target(); // no glide on first paint: start where the scroll already is
      write();
      window.addEventListener('scroll', kick, { passive: true });
      window.addEventListener('resize', onResize, { passive: true });
      resizes.observe(document.body);
      visibility.observe(el);
    };

    const stop = () => {
      window.removeEventListener('scroll', kick);
      window.removeEventListener('resize', onResize);
      resizes.disconnect();
      visibility.disconnect();
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      el.style.removeProperty('--p');
      el.style.removeProperty('--c');
    };

    const onMotionChange = () => {
      stop();
      if (!motion.matches) start();
    };

    if (!motion.matches) start();
    motion.addEventListener('change', onMotionChange);
    return () => {
      motion.removeEventListener('change', onMotionChange);
      stop();
    };
  }, [ref]);
}

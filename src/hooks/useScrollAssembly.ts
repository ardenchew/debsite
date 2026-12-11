import { useEffect, type RefObject } from 'react';

/** How smoothly the drawn progress catches up with the scroll: the time constant of an exponential ease. */
const FOLLOW_MS = 450;
/**
 * The most progress per second, so even a fast flick of the wheel takes at least about 2.8 seconds
 * to assemble the whole collage, piece after piece.
 */
const MAX_RATE = 0.36;
/** Close enough to stop animating. */
const EPSILON = 0.0005;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * Plays a scroll-assembled element once per page load, by writing its assembly progress `--p`
 * (0 to 1) as a custom property, which its CSS turns into transforms and opacity (nothing else
 * changes, so the browser never re-lays out the page).
 *
 * Progress follows the guest scrolling down: 0 while the element's top is still near the bottom of
 * the screen, 1 once the element sits centered (or near the top, if it is taller). It only ever
 * moves forward: scrolling back up leaves the pieces where they are, and once it reaches 1 the hook
 * lets go and the element stays finished until the next load. It follows with a short ease, so a
 * flick of the wheel still glides, and
 * never faster than MAX_RATE, so the pieces arrive at a leisurely pace however fast the guest scrolls.
 *
 * The element's position is measured only on resize, and each frame just reads `scrollY`, so there
 * are no layout reads while scrolling. Nothing runs while the element is far off screen.
 *
 * With reduced motion the hook does nothing, and the CSS default (`--p: 1`) shows the finished piece.
 */
export function useScrollAssembly(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let top = 0;
    let height = 0;
    let vh = window.innerHeight;
    /** The furthest the scroll has taken it: the progress never goes back. */
    let reached = 0;
    let current = 0;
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
      reached = Math.max(reached, clamp((start - y) / Math.max(1, start - end), 0, 1));
      if (reached > 0.995) reached = 1; // close enough: finish, so the hook can let go
      return reached;
    };

    const write = () => el.style.setProperty('--p', current.toFixed(4));

    const tick = (now: number) => {
      frame = 0;
      const goal = target();
      const dt = last ? Math.min(64, now - last) : 16;
      last = now;
      const eased = (goal - current) * (1 - Math.exp(-dt / FOLLOW_MS));
      current += Math.min(eased, (MAX_RATE * dt) / 1000);
      const settled = goal - current < (goal === 1 ? 0.002 : EPSILON); // skip the invisible tail at the end
      if (settled) current = goal;
      write();
      if (current >= 1) finish();
      else if (!settled) frame = requestAnimationFrame(tick);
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

    /** Done for this load: stop listening, and leave the CSS default (`--p: 1`) showing. */
    const finish = () => {
      window.removeEventListener('scroll', kick);
      window.removeEventListener('resize', onResize);
      resizes.disconnect();
      visibility.disconnect();
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      el.style.removeProperty('--p');
    };

    measure();
    current = target(); // no glide on first paint: start where the scroll already is
    if (current >= 1) return; // already scrolled past it (a deep link below): show it finished
    write();
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    resizes.observe(document.body);
    visibility.observe(el);
    return finish;
  }, [ref]);
}

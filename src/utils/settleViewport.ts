/** An on-screen keyboard covers more than this; a browser's own bars cover less. */
const KEYBOARD_MIN_PX = 120;
/** A keyboard can report its new size before it has finished sliding away, so allow for the slide. */
const KEYBOARD_SLIDE_MS = 400;
/** The page counts as settled once nothing has moved for this long. */
const STILL_MS = 120;
/** Never hold a guest up for longer than this, whatever the browser reports. */
const MAX_WAIT_MS = 1800;

/**
 * Closes the on-screen keyboard, if one is up, and brings the page back to its top; resolves once
 * both have finished moving. Phones push the page up to keep a focused field above the keyboard, so
 * without this anything at the top of the page is off screen. Returns almost at once when there is
 * no keyboard and the page is already at its top.
 */
export function settleViewport(): Promise<void> {
  const field = document.activeElement;
  const touch = window.matchMedia('(pointer: coarse)').matches;
  const hadKeyboard = touch && field instanceof HTMLInputElement;
  if (field instanceof HTMLElement) field.blur();

  const viewport = window.visualViewport;
  const covered = () =>
    viewport ? document.documentElement.clientHeight - viewport.height * viewport.scale : 0;
  const position = () => [window.scrollY, window.innerHeight, viewport?.height, viewport?.offsetTop].join();

  return new Promise((resolve) => {
    const start = performance.now();
    let last = position();
    let movedAt = start;
    let scrolling = false;
    const check = () => {
      const now = performance.now();
      const current = position();
      if (current !== last) {
        last = current;
        movedAt = now;
      }
      if (now - start > MAX_WAIT_MS) {
        window.scrollTo(0, 0);
        resolve();
        return;
      }
      const keyboardGone = covered() < KEYBOARD_MIN_PX && (!hadKeyboard || now - start > KEYBOARD_SLIDE_MS);
      const still = now - movedAt > STILL_MS;
      if (keyboardGone && window.scrollY > 1) {
        // Scrolling while the keyboard is still closing gets cancelled by the browser.
        if (!scrolling) window.scrollTo({ top: 0, behavior: 'smooth' });
        scrolling = true;
      } else if (keyboardGone && still) {
        resolve();
        return;
      }
      window.requestAnimationFrame(check);
    };
    check();
  });
}

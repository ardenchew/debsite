import { HERO_PHOTO } from '../config/heroPhoto';

/** How long a successful sign-in waits for a photo that is still loading before dissolving instead. */
const PHOTO_WAIT_MS = 1200;

const TURN_MS = 1000;
/** The photo shows still for a moment, then moves onto Home's. */
const HOLD_MS = 120;
const SETTLE_MS = 750;
const REVEAL_MS = 650;
const GENTLE = 'cubic-bezier(0.45, 0, 0.25, 1)';

/**
 * The square of the photo on the back of the card, as fractions of the photo's width (`size`, `left`)
 * and height (`top`): the couple, from some sky above their heads to the grass at their hips.
 */
const CROP = { size: 0.36, left: 0.315, top: 0.29 };

const wait = (ms: number) => new Promise<null>((resolve) => window.setTimeout(() => resolve(null), ms));

export interface BackPhoto {
  /** The photo once it can be painted at once, or null if it failed or is taking too long. */
  ready: () => Promise<HTMLImageElement | null>;
}

/** Starts loading Home's photo, behind anything the sign-in page itself needs. */
export function loadBackPhoto(): BackPhoto {
  const img = new Image();
  img.alt = '';
  img.fetchPriority = 'low';
  // sizes and srcset before src, so only the one chosen file is fetched.
  img.sizes = HERO_PHOTO.sizes;
  img.srcset = HERO_PHOTO.srcSet;
  img.src = HERO_PHOTO.src;
  // decode() settles only once the picture is downloaded and unpacked, so it can't flash in blank.
  const decoded = img.decode().then(
    () => img,
    () => null,
  );
  return { ready: () => Promise.race([decoded, wait(PHOTO_WAIT_MS)]) };
}

const div = (className: string) => {
  const el = document.createElement('div');
  el.className = className;
  return el;
};

/**
 * Takes the sign-in page into Home: a copy of the card turns over to the couple's photo, which then
 * moves onto the same photo at the top of Home as the rest of Home fades in. Call it just before
 * navigating; the copy lives on <body>, since the sign-in page unmounts, and removes itself.
 * Without a photo, or if anything goes wrong on the way, the copy simply dissolves into Home. A tap,
 * click or scroll skips the rest.
 */
export function turnCardIntoHome(page: HTMLElement, photo: HTMLImageElement | null) {
  const print = page.querySelector<HTMLElement>('.signin__print');
  if (!print) return;
  const from = print.getBoundingClientRect();
  const centerX = from.left + from.width / 2;
  const centerY = from.top + from.height / 2;

  const overlay = div('signin-handoff');
  overlay.setAttribute('aria-hidden', 'true');
  overlay.style.perspectiveOrigin = `${centerX}px ${centerY}px`;
  const ground = div('signin-handoff__ground');
  const card = div('signin-handoff__card');
  Object.assign(card.style, {
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
  });
  const front = print.cloneNode(true) as HTMLElement;
  card.append(front);
  overlay.append(ground, card);
  document.body.append(overlay);

  let leaving = false;
  const dissolve = (ms: number) => {
    if (leaving) return;
    leaving = true;
    const remove = () => overlay.remove();
    overlay.style.pointerEvents = 'none';
    overlay.animate({ opacity: [1, 0] }, { duration: ms, easing: 'ease-in-out', fill: 'both' }).finished.then(remove, remove);
    window.setTimeout(remove, ms + 1000);
  };
  for (const type of ['pointerdown', 'wheel'] as const) {
    overlay.addEventListener(type, () => dissolve(300), { passive: true });
  }

  if (!photo) {
    dissolve(700);
    return;
  }
  // Whatever happens, never leave the copy over Home.
  window.setTimeout(() => dissolve(300), 6000);

  // The back: the photo in the same mat, cropped to the couple.
  const mat = parseFloat(getComputedStyle(print).paddingLeft);
  const side = from.width - 2 * mat;
  const photoWidth = side / CROP.size;
  const photoHeight = (photoWidth * HERO_PHOTO.height) / HERO_PHOTO.width;
  const back = div('signin__print signin-handoff__back');
  const crop = div('signin-handoff__photo');
  Object.assign(photo.style, {
    width: `${photoWidth}px`,
    height: `${photoHeight}px`,
    left: `${-CROP.left * photoWidth}px`,
    top: `${-CROP.top * photoHeight}px`,
  });
  crop.append(photo);
  back.append(crop);
  card.classList.add('signin-handoff__card--3d');
  card.append(back);

  void (async () => {
    // Painted once, hidden behind the front, before anything moves.
    await photo.decode();
    const turn = card.animate(
      [{ transform: 'rotateY(0deg)' }, { transform: 'translateZ(60px) rotateY(90deg)', offset: 0.5 }, { transform: 'rotateY(180deg)' }],
      { duration: TURN_MS, easing: GENTLE, fill: 'both' },
    );
    await turn.finished;
    if (leaving) return;

    // Lay the back flat: fading a card that is still 3D flattens it and shows its front, mirrored.
    front.remove();
    card.classList.remove('signin-handoff__card--3d');
    back.style.transform = 'none';
    turn.cancel();

    const home = document.querySelector<HTMLImageElement>('.hero__photo');
    if (!home) {
      dissolve(700);
      return;
    }
    // Home's own copy is in the cache by now; make sure it can be painted before showing it.
    await Promise.race([home.decode().catch(() => null), wait(PHOTO_WAIT_MS)]);
    if (leaving) return;

    const to = home.getBoundingClientRect();
    const scale = to.width / photoWidth;
    const x = to.left + (CROP.left + CROP.size / 2) * to.width - centerX;
    const y = to.top + CROP.top * to.height + (side * scale) / 2 - centerY;
    const style = getComputedStyle(back);
    back.animate(
      { backgroundColor: [style.backgroundColor, 'transparent'], outlineColor: [style.outlineColor, 'transparent'], boxShadow: [style.boxShadow, 'none'] },
      { duration: 550, delay: HOLD_MS, easing: 'ease-in-out', fill: 'both' },
    );
    card.animate([{ transform: 'none' }, { transform: `translate(${x}px, ${y}px) scale(${scale})` }], {
      duration: SETTLE_MS,
      delay: HOLD_MS,
      easing: GENTLE,
      fill: 'both',
    });
    // Home comes in only as the photo lands, so the couple is never seen twice.
    await wait(HOLD_MS + SETTLE_MS - 90);
    dissolve(REVEAL_MS);
  })().catch(() => dissolve(300));
}

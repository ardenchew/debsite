import { cloudinarySrcSet, cloudinaryUrl } from '../utils/cloudinary';

const PHOTO = 'debsite/hero';

/**
 * The photo at the top of Home. The sign-in page loads it ahead (src/utils/cardTurn.ts) and shows it
 * on the back of the save the date, so both take these same values: the browser then picks the same
 * file, already in its cache when Home opens.
 *
 * `sizes` must match `.hero`'s `--photo-w` in index.css: the photo's rendered width. It is at least
 * the screen's width and at most 300% of it (so a phone is mostly the couple, who span the middle
 * quarter of the frame from head to hip), and no wider than 160% of the screen's height (so a
 * landscape screen shows the whole width and the sky above the couple keeps its room).
 */
export const HERO_PHOTO = {
  src: cloudinaryUrl(PHOTO, { w: 1600, c: 'limit' }),
  srcSet: cloudinarySrcSet(PHOTO, [640, 960, 1280, 1600, 2000, 2400, 3000]),
  sizes: 'max(100vw, min(300vw, 160vh))',
  width: 4500,
  height: 3000,
};

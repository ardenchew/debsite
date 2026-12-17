import { Countdown } from '../components/Countdown';
import { WEDDING_DATE } from '../config/wedding';
import { cloudinarySrcSet, cloudinaryUrl } from '../utils/cloudinary';

const PHOTO = 'debsite/hero';

/**
 * Must match `.hero`'s `--photo-w` in index.css: the photo's rendered width, for `sizes`. It is
 * at least the screen's width and at most 300% of it (so a phone is mostly the couple, who span
 * the middle quarter of the frame from head to hip), and no wider than 160% of the screen's height (so a landscape screen
 * shows the whole width and the sky above the couple keeps its room).
 */
const PHOTO_SIZES = 'max(100vw, min(300vw, 160vh))';

/**
 * The top of the page: the couple's photo sits low, with the screen's bottom edge just below their
 * hips (a band of grass showing), and its open sky fades into the page, where the names, place, date and countdown sit.
 */
export function Hero() {
  return (
    <section id="home" className="hero" aria-labelledby="home-title">
      <div className="hero__content">
        <h1 id="home-title" className="hero__names">
          Debbie <span className="hero__amp">&amp;</span> Devin
        </h1>
        <p className="hero__place">Newport, Rhode Island</p>
        <p className="hero__date">October 2027</p>
        <Countdown target={WEDDING_DATE} label="Countdown to Match Day" />
      </div>
      <div className="hero__media">
        <img
          className="hero__photo"
          src={cloudinaryUrl(PHOTO, { w: 1600, c: 'limit' })}
          srcSet={cloudinarySrcSet(PHOTO, [640, 960, 1280, 1600, 2000, 2400, 3000])}
          sizes={PHOTO_SIZES}
          width={4500}
          height={3000}
          alt="Debbie and Devin holding hands in tall grass on a bluff above the sea, under a wide, pale cloudy sky"
          fetchPriority="high"
        />
      </div>
    </section>
  );
}

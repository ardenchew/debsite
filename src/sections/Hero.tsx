import { Countdown } from '../components/Countdown';
import { WEDDING_DATE } from '../config/wedding';
import { cloudinarySrcSet, cloudinaryUrl } from '../utils/cloudinary';

const PHOTO = 'debsite/home_couple';

/**
 * Must match `.hero`'s `--photo-w` in index.css: the photo's rendered width, for `sizes`. It is
 * at least the screen's width, three times it at most (so a phone shows the couple, the middle
 * third) and no wider than 180% of the screen's height (so the text above keeps its room).
 */
const PHOTO_SIZES = 'max(100vw, min(300vw, 180vh))';

/**
 * The top of the page: the couple's photo sits low, with the screen's bottom edge at their waists,
 * and the sky above it melts into the page, where the names, place, date and countdown sit.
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
        {/*
          The photo's top rows, flipped, stretched and blurred into a haze that carries its overcast
          sky up the screen and fades out into the page. It is drawn from a small copy.
        */}
        <div className="hero__sky" aria-hidden="true">
          <div
            className="hero__sky-fill"
            style={{ backgroundImage: `url("${cloudinaryUrl(PHOTO, { w: 640, c: 'limit' })}")` }}
          />
        </div>
        <img
          className="hero__photo"
          src={cloudinaryUrl(PHOTO, { w: 1600, c: 'limit' })}
          srcSet={cloudinarySrcSet(PHOTO, [640, 960, 1280, 1600, 2000, 2400])}
          sizes={PHOTO_SIZES}
          width={2400}
          height={1300}
          alt="Debbie and Devin, arm in arm in tall autumn brush under an overcast sky"
          fetchPriority="high"
        />
      </div>
    </section>
  );
}

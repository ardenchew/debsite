import { Countdown } from '../components/Countdown';
import { HERO_PHOTO } from '../config/heroPhoto';
import { WEDDING_DATE } from '../config/wedding';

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
        <p className="hero__date">October 9, 2027</p>
        <Countdown target={WEDDING_DATE} label="Countdown to Match Day" />
      </div>
      <div className="hero__media">
        <img
          className="hero__photo"
          {...HERO_PHOTO}
          alt="Debbie and Devin holding hands in tall grass on a bluff above the sea, under a wide, pale cloudy sky"
          fetchPriority="high"
        />
      </div>
    </section>
  );
}

import { useEffect, useRef, useState, type RefObject } from "react";
import { fetchWelcome } from "../api/welcome";
import { MonogramCrest } from "../components/MonogramCrest";
import { PolaroidGrid } from "../components/PolaroidGrid";
import { useUser } from "../hooks/useUser";
import { resolveAsset } from "../utils/asset";
import {
  DEFAULT_WELCOME,
  welcomeParagraphs,
  type WelcomeLetter,
} from "../welcome/shared";

const CALLAS = (width: number, ext: "avif" | "webp" | "jpg") =>
  resolveAsset(`img/welcome-callas-sepia-${width}.${ext}`);
const callaSet = (ext: "avif" | "webp" | "jpg") =>
  `${CALLAS(1200, ext)} 1200w, ${CALLAS(2400, ext)} 2400w`;

/**
 * The band between the hero and the schedule: the welcome letter from the couple (admins edit it on
 * the Admin page) under their D D monogram crest, on a frosted-glass card that fades in as it
 * scrolls into view (and out again as it leaves when scrolling up; on phones, step by step with the
 * scroll), with a two-by-two grid of their photos beside it (below it on phones) that
 * comes in after it. Behind them, a photo of pink calla lilies, darkened and warmed toward sepia, with film
 * grain, meeting the hero photo in espresso at a fine champagne hairline and fading into the schedule below. It
 * has no menu item; scrolling through it keeps Home highlighted (see SECTION_PARTS in
 * config/nav.ts).
 */
export function WelcomeSection() {
  const letter = useWelcomeLetter();
  const card = useRef<HTMLElement>(null);
  const seen = useInView(card);
  useArrival(card);
  const photos = useRef<HTMLDivElement>(null);
  const photosSeen = useInView(photos);
  const cardClass = [
    "welcome__letter",
    letter && "welcome__letter--ready",
    seen && "welcome__letter--seen",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <section
      id="welcome"
      className="welcome"
      aria-label="A welcome from Debbie and Devin"
    >
      <div className="welcome__seam" aria-hidden="true" />
      <picture className="welcome__photo">
        <source type="image/avif" srcSet={callaSet("avif")} sizes="100vw" />
        <source type="image/webp" srcSet={callaSet("webp")} sizes="100vw" />
        <img
          src={CALLAS(2400, "jpg")}
          srcSet={callaSet("jpg")}
          sizes="100vw"
          alt=""
          decoding="async"
        />
      </picture>
      <div className="welcome__inner">
        <article ref={card} className={cardClass}>
          <MonogramCrest className="welcome__crest" />
          {letter && (
            <>
              {welcomeParagraphs(letter.body).map((text, i) => (
                <p key={i}>{text}</p>
              ))}
              {letter.closing && (
                <p className="welcome__closing">{letter.closing}</p>
              )}
              <p className="welcome__signature">{letter.signature}</p>
            </>
          )}
        </article>
        <div ref={photos} className="welcome__photos">
          {/* The photos come in after the letter, and (on phones, below it) once they're in view. */}
          <PolaroidGrid shown={Boolean(letter) && seen && photosSeen} />
        </div>
      </div>
    </section>
  );
}

/**
 * Whether the element has come into view (its top above the lowest eighth of the screen) and not
 * since slid back down out of it: the card and photos fade in as they come up into view and back
 * out only when the guest scrolls up past them. Leaving over the top, scrolling down, keeps them
 * shown. Always true with reduced motion, which shows them without the fades.
 */
function useInView(ref: RefObject<HTMLElement | null>): boolean {
  const [still] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [inView, setInView] = useState(still);
  useEffect(() => {
    const el = ref.current;
    if (still || !el) return;
    // A scroll check rather than an IntersectionObserver, which reports only changes in whether
    // it intersects and so misses a jump from above the screen straight to below it.
    let frame = 0;
    const check = () => {
      frame = 0;
      const { top, bottom } = el.getBoundingClientRect();
      const line = window.innerHeight * 0.88;
      if (top < line && bottom > 0) setInView(true);
      // Below the screen (scrolled back up past it); above it, it stays as it was.
      else if (top >= line) setInView(false);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [ref, still]);
  return inView;
}

/** Where the card's top is on the screen, as a share of its height, as it starts and ends its fade. */
const ARRIVAL_START = 0.98;
const ARRIVAL_END = 0.45;

/**
 * Keeps --arrival on the element at how far it has come up into view, from 0 (its top at the foot
 * of the screen) to 1 (about halfway up), eased at both ends. The stacked layout's styles fade the
 * letter by it, so a flick of the thumb can't make it pop in the way a timed fade does.
 */
function useArrival(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      // clientHeight, unlike innerHeight, holds still as a phone browser's toolbar comes and goes.
      const screen = document.documentElement.clientHeight;
      const top = el.getBoundingClientRect().top / screen;
      const t = Math.min(1, Math.max(0, (ARRIVAL_START - top) / (ARRIVAL_START - ARRIVAL_END)));
      el.style.setProperty("--arrival", (t * t * (3 - 2 * t)).toFixed(3));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [ref]);
}

/** The saved letter, or the placeholder if it can't be loaded; null while loading. */
function useWelcomeLetter(): WelcomeLetter | null {
  const { user, password } = useUser();
  const [letter, setLetter] = useState<WelcomeLetter | null>(null);
  const slug = user?.slug;
  useEffect(() => {
    if (!slug || !password) return;
    let cancelled = false;
    fetchWelcome({ slug, password }).then(
      (saved) => !cancelled && setLetter(saved),
      () => !cancelled && setLetter(DEFAULT_WELCOME),
    );
    return () => {
      cancelled = true;
    };
  }, [slug, password]);
  return letter;
}

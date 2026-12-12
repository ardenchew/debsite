import { useEffect, useRef, useState, type RefObject } from 'react';
import { fetchWelcome } from '../api/welcome';
import { Collage } from '../components/collage/Collage';
import { MonogramCrest } from '../components/MonogramCrest';
import { useUser } from '../hooks/useUser';
import { resolveAsset } from '../utils/asset';
import { DEFAULT_WELCOME, welcomeParagraphs, type WelcomeLetter } from '../welcome/shared';

const ROSES = (width: number, ext: 'avif' | 'webp' | 'jpg') =>
  resolveAsset(`img/welcome-roses-${width}.${ext}`);
const roseSet = (ext: 'avif' | 'webp' | 'jpg') => `${ROSES(1200, ext)} 1200w, ${ROSES(2400, ext)} 2400w`;

/**
 * Two bands between the hero and the schedule. First the welcome letter from the couple (admins
 * edit it on the Admin page) under their D D monogram crest, on a frosted-glass card that fades in
 * as it scrolls into view. Behind it, a champagne-toned, softly blurred photo of garden roses with
 * film grain, meeting the hero photo at a fine champagne hairline; the card sits to the left so the
 * large peach rose at upper right stays clear. Then a dark band where the scroll-assembled collage
 * plays once. Neither has a menu item; scrolling through them keeps Home highlighted (see
 * SECTION_PARTS in config/nav.ts).
 */
export function WelcomeSection() {
  const letter = useWelcomeLetter();
  const card = useRef<HTMLElement>(null);
  const seen = useSeen(card);
  const cardClass = ['welcome__letter', letter && 'welcome__letter--ready', seen && 'welcome__letter--seen']
    .filter(Boolean)
    .join(' ');
  return (
    <>
      <section id="welcome" className="welcome" aria-label="A welcome from Debbie and Devin">
        <div className="welcome__seam" aria-hidden="true" />
        <picture className="welcome__photo">
          <source type="image/avif" srcSet={roseSet('avif')} sizes="100vw" />
          <source type="image/webp" srcSet={roseSet('webp')} sizes="100vw" />
          <img src={ROSES(2400, 'jpg')} srcSet={roseSet('jpg')} sizes="100vw" alt="" decoding="async" />
        </picture>
        <div className="welcome__inner">
          <article ref={card} className={cardClass}>
            <MonogramCrest className="welcome__crest" />
            {letter && (
              <>
                {welcomeParagraphs(letter.body).map((text, i) => (
                  <p key={i}>{text}</p>
                ))}
                {letter.closing && <p className="welcome__closing">{letter.closing}</p>}
                <p className="welcome__signature">{letter.signature}</p>
              </>
            )}
          </article>
        </div>
      </section>
      <section id="welcome-collage" className="welcome-collage" aria-label="Keepsakes from Newport">
        <Collage />
      </section>
    </>
  );
}

/**
 * True once the element has scrolled a little way into view, so the card can fade in then; true at
 * once with reduced motion, which shows the card without the fade.
 */
function useSeen(ref: RefObject<HTMLElement | null>): boolean {
  const [seen, setSeen] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    const el = ref.current;
    if (seen || !el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setSeen(true);
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, seen]);
  return seen;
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

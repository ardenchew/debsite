import { useEffect, useState } from 'react';
import { fetchGifts } from '../api/gifts';
import { DEFAULT_GIFTS, isRegistryUrl, type GiftsInfo } from '../gifts/shared';
import { useUser } from '../hooks/useUser';
import { resolveAsset } from '../utils/asset';
import { welcomeParagraphs } from '../welcome/shared';

/**
 * The last section: two Honey Deuces (the US Open's cocktail) mid-toast beside a short note from
 * the couple and a registry button. Admins edit the note, link and label on the Admin page; with no
 * link, a "coming soon" line stands in for the button.
 */
export function GiftsSection() {
  const gifts = useGifts();
  const url = gifts?.registryUrl && isRegistryUrl(gifts.registryUrl) ? gifts.registryUrl : '';
  return (
    <section id="gifts" className="section section--last gifts" aria-labelledby="gifts-title">
      <div className="gifts__inner">
        <header className="gifts__head">
          <h2 id="gifts-title">Gifts</h2>
          <div className="gifts__flourish" aria-hidden="true">
            <TennisBall />
          </div>
        </header>
        <div className="gifts__body">
          <picture className="gifts__art">
            <source srcSet={resolveAsset('img/honey-deuce-pair.avif')} type="image/avif" />
            <source srcSet={resolveAsset('img/honey-deuce-pair.webp')} type="image/webp" />
            <img
              src={resolveAsset('img/honey-deuce-pair.png')}
              width={540}
              height={514}
              alt="Two Honey Deuce cocktails, pink lemonade with honeydew melon balls, raised in a toast"
              loading="lazy"
              decoding="async"
            />
          </picture>
          <div className={gifts ? 'gifts__text gifts__text--ready' : 'gifts__text'}>
            {gifts && (
              <>
                {welcomeParagraphs(gifts.note).map((text, i) => (
                  <p key={i}>{text}</p>
                ))}
                {url ? (
                  <a className="gifts__button" href={url} target="_blank" rel="noopener noreferrer">
                    {gifts.registryLabel}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : (
                  <p className="gifts__soon">Registry coming soon</p>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/** A small tennis ball in the brass of the rule: a ring and its two curved seams. */
function TennisBall() {
  return (
    <svg className="gifts__ball" viewBox="0 0 16 16" width="14" height="14">
      <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M3.2 2.9c2.4 2.6 2.4 7.6 0 10.2M12.8 2.9c-2.4 2.6-2.4 7.6 0 10.2" fill="none" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

/** The saved note and link, or the defaults if they can't be loaded; null while loading. */
function useGifts(): GiftsInfo | null {
  const { user, password } = useUser();
  const [gifts, setGifts] = useState<GiftsInfo | null>(null);
  const slug = user?.slug;
  useEffect(() => {
    if (!slug || !password) return;
    let cancelled = false;
    fetchGifts({ slug, password }).then(
      (saved) => !cancelled && setGifts(saved),
      () => !cancelled && setGifts(DEFAULT_GIFTS),
    );
    return () => {
      cancelled = true;
    };
  }, [slug, password]);
  return gifts;
}

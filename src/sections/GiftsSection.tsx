import { useEffect, useState } from 'react';
import { fetchGifts } from '../api/gifts';
import { DEFAULT_GIFTS, isRegistryUrl, type GiftsInfo } from '../gifts/shared';
import { useUser } from '../hooks/useUser';
import { resolveAsset } from '../utils/asset';
import { welcomeParagraphs } from '../welcome/shared';

/**
 * The section before the FAQ: a rose title in engraved capitals over a short note from the couple and a registry button,
 * with two Honey Deuces (the US Open's cocktail) mid-toast beside them. Admins edit the note, link and label on the Admin page; with no
 * link, a "coming soon" line stands in for the button.
 */
export function GiftsSection() {
  const gifts = useGifts();
  const url = gifts?.registryUrl && isRegistryUrl(gifts.registryUrl) ? gifts.registryUrl : '';
  return (
    <section id="gifts" className="section gifts" aria-labelledby="gifts-title">
      <div className="gifts__inner">
        <div className="gifts__body">
          <header className="info-head gifts__head">
            <h2 id="gifts-title" className="info-head__title gifts__title">
              Gift
            </h2>
            <span className="info-rule" aria-hidden="true">
              <span className="info-rule__diamond" />
            </span>
          </header>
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

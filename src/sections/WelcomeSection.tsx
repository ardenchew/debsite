import { useEffect, useState } from 'react';
import { fetchWelcome } from '../api/welcome';
import { Collage } from '../components/collage/Collage';
import { useUser } from '../hooks/useUser';
import { DEFAULT_WELCOME, welcomeParagraphs, type WelcomeLetter } from '../welcome/shared';

/**
 * The dark band between the hero and the schedule: a scroll-assembled collage beside a short,
 * right-aligned welcome letter from the couple, which admins edit on the Admin page. It has no menu
 * item of its own; scrolling through it keeps Home highlighted (see SECTION_PARTS in config/nav.ts).
 */
export function WelcomeSection() {
  const letter = useWelcomeLetter();
  return (
    <section id="welcome" className="welcome" aria-label="A welcome from Debbie and Devin">
      <div className="welcome__inner">
        <Collage />
        <article className={letter ? 'welcome__letter welcome__letter--ready' : 'welcome__letter'}>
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
  );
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

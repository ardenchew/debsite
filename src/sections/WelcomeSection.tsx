import { Collage } from '../components/collage/Collage';
import { WELCOME_LETTER } from '../config/welcome';

/**
 * The dark band between the hero and the schedule: a scroll-assembled collage beside a short,
 * right-aligned welcome letter from the couple. It has no menu item of its own; scrolling through it
 * keeps Home highlighted (see SECTION_PARTS in config/nav.ts).
 */
export function WelcomeSection() {
  const { eyebrow, title, paragraphs, closing, signature } = WELCOME_LETTER;
  return (
    <section id="welcome" className="welcome" aria-labelledby="welcome-title">
      <div className="welcome__inner">
        <Collage />
        <article className="welcome__letter">
          <p className="welcome__eyebrow">{eyebrow}</p>
          <h2 id="welcome-title" className="welcome__title">
            {title}
          </h2>
          {paragraphs.map((text) => (
            <p key={text.slice(0, 24)}>{text}</p>
          ))}
          <p className="welcome__closing">{closing}</p>
          <p className="welcome__signature">{signature}</p>
        </article>
      </div>
    </section>
  );
}

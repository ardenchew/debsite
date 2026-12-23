import { useId, useState, type ReactNode } from 'react';

interface Question {
  q: string;
  a: ReactNode;
}

/** The couple's own answers. Keep the RSVP date in step with RSVP_REPLY_BY in config/wedding.ts. */
const QUESTIONS: Question[] = [
  {
    q: 'What time should I arrive?',
    a: (
      <p>
        The ceremony starts promptly at 5:00 PM. The grounds are open to the public until 4:30 PM, so
        feel free to arrive any time before then to look around and get settled. We recommend arriving
        by 4:30 PM.
      </p>
    ),
  },
  {
    q: 'What should I wear?',
    a: (
      <p>
        Garden formal/black tie optional: tuxedos or dark suits for men, floor length or elegant midi
        dresses for women. Would love bright colors, patterns, textures, all of the above! Because the
        ceremony will take place on grass, we recommend block heels or wedges. Please avoid wearing
        stiletto heels.
      </p>
    ),
  },
  {
    q: 'Is the ceremony/reception indoors or outdoors?',
    a: (
      <p>
        Both the ceremony and reception will be outdoors so please be prepared for chilly weather in
        the evening.
      </p>
    ),
  },
  {
    q: 'Can I bring a guest?',
    a: (
      <p>
        To ensure we can accommodate all our beloved guests, only those explicitly named on your
        invitation are included. Thank you for understanding!
      </p>
    ),
  },
  {
    q: 'Are children welcome?',
    a: (
      <p>
        We love your kids, however, we have chosen to make our wedding day adults only. Thank you for
        understanding and we appreciate you making arrangements ahead of time so you can celebrate with
        us!
      </p>
    ),
  },
  {
    q: 'Is there parking for the ceremony or reception?',
    a: (
      <p>
        The Tennis Hall of Fame unfortunately does not have a public parking lot. There is street
        parking available on Bellevue Avenue and public lots nearby. We will be offering complimentary
        shuttles from the room blocks but for guests staying elsewhere, we suggest a taxi or rideshare.
      </p>
    ),
  },
  {
    q: 'What if I have a food allergy or dietary restriction?',
    a: (
      <p>
        We want everyone to eat well and stay safe! Please list any allergies, intolerances, or dietary
        restrictions on your RSVP so we can coordinate accordingly. Our menu will include vegetarian
        and gluten free choices.
      </p>
    ),
  },
  {
    q: 'What will the weather be like?',
    a: (
      <p>
        Early October in Newport is usually crisp and bright with temperatures in the mid 60s during
        the daytime and evenings in the 50s. We recommend bringing a light layer.
      </p>
    ),
  },
  {
    q: 'When should I RSVP by?',
    a: (
      <p>
        Kindly submit your RSVP by August 15th through the website to help us finalize all details for
        the celebration.
      </p>
    ),
  },
];

/** The last section: questions and answers, each answer folding open beneath its question. */
export function FaqSection() {
  return (
    <section id="faq" className="section section--last faq" aria-labelledby="faq-title">
      <div className="faq__inner">
        <header className="info-head">
          <p className="info-head__kicker">Good to know</p>
          <h2 id="faq-title" className="info-head__title">
            Questions &amp; Answers
          </h2>
          <span className="info-rule" aria-hidden="true">
            <span className="info-rule__diamond" />
          </span>
        </header>
        <div className="faq__list">
          {QUESTIONS.map((item) => (
            <FaqItem key={item.q} {...item} />
          ))}
        </div>
      </div>
    </section>
  );
}

function FaqItem({ q, a }: Question) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const buttonId = `${id}-q`;
  const panelId = `${id}-a`;
  return (
    <div className={open ? 'faq__item faq__item--open' : 'faq__item'}>
      <h3 className="faq__q">
        <button
          id={buttonId}
          type="button"
          className="faq__button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
        >
          <span>{q}</span>
          <span className="faq__mark" aria-hidden="true" />
        </button>
      </h3>
      {/* Grows from 0fr to 1fr so the height can ease open; inert while closed. */}
      <div id={panelId} role="region" aria-labelledby={buttonId} className="faq__panel" inert={!open}>
        <div className="faq__answer">{a}</div>
      </div>
    </div>
  );
}

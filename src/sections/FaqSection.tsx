import { useId, useState, type ReactNode } from 'react';
import { Tbd } from './InfoSections';

interface Question {
  q: string;
  a: ReactNode;
}

/** Placeholder answers until the couple confirms them; anything unsettled is marked TBD. */
const QUESTIONS: Question[] = [
  {
    q: 'What should I wear?',
    a: (
      <>
        <p>
          Each event has its own dress code, listed under it on the Schedule. For the wedding itself
          we’re thinking black tie optional <Tbd />.
        </p>
        <p>
          Part of the evening may be on the grass courts, so block heels or flats will be kinder to
          you (and the lawn) than stilettos.
        </p>
      </>
    ),
  },
  {
    q: 'Can I bring a guest?',
    a: (
      <p>
        Your invitation, and your RSVP, list everyone in your party. If you have questions about
        yours, please reach out to us directly.
      </p>
    ),
  },
  {
    q: 'Are children welcome?',
    a: (
      <p>
        We love your little ones. Our plans for children at the wedding are still being finalized{' '}
        <Tbd />.
      </p>
    ),
  },
  {
    q: 'Where should I park?',
    a: (
      <p>
        The Hall of Fame doesn’t have its own lot. There is street parking on Bellevue Avenue and
        public lots nearby, but we suggest a taxi, a rideshare or the shuttle from the room block{' '}
        <Tbd />. The Travel section above has more.
      </p>
    ),
  },
  {
    q: 'What will the weather be like?',
    a: (
      <p>
        Early October in Newport is usually crisp and bright: days in the mid 60s °F and evenings in
        the 50s, cooler by the water. Bring a wrap or a jacket for after dark.
      </p>
    ),
  },
  {
    q: 'When should I RSVP by?',
    a: (
      <p>
        Please reply through the RSVP tab by the date on your invitation <Tbd />. You can change
        your answer there until then.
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

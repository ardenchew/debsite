import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type FormEvent, type ReactNode, type Ref } from 'react';
import { ApiError } from '../api/client';
import { FrameDivider } from '../components/FrameOrnaments';
import { EVENT_TIME_ZONE } from '../config/events';
import { RSVP_REPLY_BY } from '../config/wedding';
import { displayName } from '../guests/shared';
import { useRsvp } from '../hooks/useRsvp';
import { attendsDinner, dishName, type DinnerMenu, type MealId } from '../rsvp/menu';
import {
  DIETARY_MAX_LENGTH,
  formatPhone,
  normalizePhone,
  type GuestRsvpUpdate,
  type PartyMemberRsvp,
  type PartyRsvpResponse,
} from '../rsvp/shared';

/*
 * The RSVP, drawn as the reply card tucked into a wedding invitation. It follows ardenchew/wed's
 * flow:
 * - review: a party that has already replied opens on what they said, with a cue to change it;
 * - who: a guest with a party chooses whom they're replying for;
 * - respond: each chosen guest accepts or declines (one answer for every event they're invited
 *   to), then gives a mobile number and chooses a main course if they're coming;
 * - done: a thank-you, or a "we'll miss you" if everyone declined.
 * Everything is saved in one PUT /rsvp.
 */

type Step = 'review' | 'who' | 'respond' | 'done';

/** One guest's unsaved answers. */
interface Draft {
  /** Event slug → answer; missing = not answered. */
  responses: Record<string, boolean>;
  phone: string;
  meal: MealId | null;
  dietary: string;
  /** Whether the "Dietary restrictions or allergies" box is ticked (and the note shown). */
  hasDietary: boolean;
}

/** A problem to point out: for one guest (and one of their fields), or for the whole card. */
interface Problem {
  message: string;
  guest?: string;
  field?: 'answer' | 'phone' | 'meal' | 'dietary';
}

const replyByFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: EVENT_TIME_ZONE,
  month: 'long',
  day: 'numeric',
  year: 'numeric',
});

const initialDrafts = (party: PartyMemberRsvp[]): Record<string, Draft> =>
  Object.fromEntries(
    party.map((member) => [
      member.slug,
      {
        responses: { ...member.responses },
        phone: member.phone ? formatPhone(member.phone) : '',
        meal: member.meal,
        dietary: member.dietary,
        hasDietary: member.dietary !== '',
      },
    ]),
  );

/** Sizes a textarea to its text: one line when empty, growing as the guest types. */
function fitToText(el: HTMLTextAreaElement | null) {
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;
}

const hasAnswered = (member: PartyMemberRsvp) => member.events.some((slug) => member.responses[slug] !== undefined);

/** True / false when all of the guest's events share that answer; otherwise undefined. */
function allChoice(draft: Draft, events: string[]): boolean | undefined {
  const first = draft.responses[events[0]];
  return events.every((slug) => draft.responses[slug] === first) ? first : undefined;
}

const attendsAny = (events: string[], responses: Record<string, boolean | undefined>) =>
  events.some((slug) => responses[slug] === true);

const needsMeal = (menu: DinnerMenu, member: PartyMemberRsvp, draft: Draft) =>
  attendsDinner(menu, member.events, (slug) => draft.responses[slug] === true);

/** Small brass ornament: two interlocking rings between laurel sprigs. */
function RingsOrnament() {
  return (
    <svg className="reply-ornament" viewBox="0 0 96 32" width="96" height="32" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeLinecap="round">
        <circle cx="42.5" cy="16" r="7.5" strokeWidth="1.3" />
        <circle cx="53.5" cy="16" r="7.5" strokeWidth="1.3" />
        <path strokeWidth="1" d="M4 22 Q16 12 30 14" />
        <path strokeWidth="1" d="M92 22 Q80 12 66 14" />
      </g>
      <g fill="currentColor">
        <path d="M12 18.5 q-1 -5 3.5 -6 q0.5 4.5 -3.5 6 Z" />
        <path d="M20 15.5 q-0.5 -5 4 -5.5 q0 4.5 -4 5.5 Z" />
        <path d="M84 18.5 q1 -5 -3.5 -6 q-0.5 4.5 3.5 6 Z" />
        <path d="M76 15.5 q0.5 -5 -4 -5.5 q0 4.5 4 5.5 Z" />
      </g>
    </svg>
  );
}

/** The card's heading: an optional small-caps line, a script title, the reply-by date, a fleuron. */
function ReplyHeader({
  titleRef,
  kicker,
  title,
  showReplyBy,
  ornament = <FrameDivider className="reply-header__divider" />,
}: {
  titleRef?: Ref<HTMLHeadingElement>;
  kicker?: string;
  title: string;
  showReplyBy: boolean;
  ornament?: ReactNode;
}) {
  return (
    <header className="reply-header">
      {kicker && <p className="reply-header__kicker">{kicker}</p>}
      <h2 id="rsvp-title" className="reply-header__title" ref={titleRef} tabIndex={-1}>
        {title}
      </h2>
      {showReplyBy && RSVP_REPLY_BY && (
        <p className="reply-header__by">by {replyByFormat.format(RSVP_REPLY_BY)}</p>
      )}
      {ornament}
    </header>
  );
}

/** A choice drawn as a pill or card over a real radio (or checkbox) input. */
function ChoiceInput({
  type = 'radio',
  name,
  checked,
  onChange,
  className,
  invalid,
  children,
}: {
  type?: 'radio' | 'checkbox';
  name: string;
  checked: boolean;
  onChange: () => void;
  className: string;
  invalid?: boolean;
  children: ReactNode;
}) {
  return (
    <label className={className}>
      <input
        type={type}
        className="reply-choice__input"
        name={name}
        checked={checked}
        onChange={onChange}
        aria-invalid={invalid || undefined}
      />
      {children}
    </label>
  );
}

/** Accept / decline as two pills, over a fieldset of two radios. */
function AcceptDecline({
  name,
  legend,
  value,
  onChange,
  invalid,
}: {
  name: string;
  legend: string;
  value: boolean | undefined;
  onChange: (attending: boolean) => void;
  invalid?: boolean;
}) {
  return (
    <fieldset className="reply-pills">
      <legend className="sr-only">{legend}</legend>
      <div className="reply-pills__row">
        {[true, false].map((option) => (
          <ChoiceInput
            key={String(option)}
            name={name}
            checked={value === option}
            onChange={() => onChange(option)}
            invalid={invalid}
            className={`reply-pill reply-pill--${option ? 'yes' : 'no'}`}
          >
            <AnswerIcon attending={option} />
            <span className="reply-pill__text">{option ? 'Accepts' : 'Declines'}</span>
          </ChoiceInput>
        ))}
      </div>
    </fieldset>
  );
}

/** A tick or a cross, so accepting and declining differ by more than color. */
function AnswerIcon({ attending }: { attending: boolean }) {
  return (
    <svg className="reply-icon" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path
        d={attending ? 'M3 8.5 L6.5 12 L13 4.5' : 'M4 4 L12 12 M12 4 L4 12'}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

type Tone = 'yes' | 'partial' | 'no' | 'pending';

/** A guest's answer in a word: one answer covers all their events (older replies may differ). */
function answerOf(member: PartyMemberRsvp): { label: string; tone: Tone } {
  if (member.events.length === 0) return { label: 'No events yet', tone: 'pending' };
  const choice = allChoice({ responses: member.responses, phone: '', meal: null, dietary: '', hasDietary: false }, member.events);
  if (choice === true) return { label: 'Accepts', tone: 'yes' };
  if (choice === false) return { label: 'Declines', tone: 'no' };
  if (attendsAny(member.events, member.responses)) return { label: 'Accepts in part', tone: 'partial' };
  return { label: 'Awaiting reply', tone: 'pending' };
}

/** Each guest as a small card: their name and answer, then their dinner and mobile. */
function ReplySummary({
  members,
  data,
  onReply,
}: {
  members: PartyMemberRsvp[];
  data: PartyRsvpResponse;
  /** Given, a guest awaiting a reply gets a button to reply for just them. */
  onReply?: (member: PartyMemberRsvp) => void;
}) {
  return (
    <ul className="reply-summary">
      {members.map((member) => {
        const coming = attendsAny(member.events, member.responses);
        const dinner = attendsDinner(data.menu, member.events, (slug) => member.responses[slug] === true)
          ? (dishName(data.menu, member.meal) ?? 'Not chosen yet')
          : null;
        const phone = coming && member.phone ? formatPhone(member.phone) : null;
        const dietary = coming && member.dietary ? member.dietary : null;
        const answer = answerOf(member);
        return (
          <li key={member.slug} className={`reply-summary__guest reply-summary__guest--${answer.tone}`}>
            <div className="reply-summary__top">
              <span className="reply-summary__name">
                {displayName(member)}
                {data.party.length > 1 && member.slug === data.self && <span className="reply-you"> (you)</span>}
              </span>
              {onReply && answer.tone === 'pending' && member.events.length > 0 ? (
                <button
                  type="button"
                  className="reply-badge reply-badge--pending reply-badge--action"
                  onClick={() => onReply(member)}
                  aria-label={`Awaiting reply: reply for ${member.first}`}
                >
                  Awaiting reply
                  <svg className="reply-icon" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                    <path d="M3 8 H12.5 M9 4.5 L12.5 8 L9 11.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              ) : (
                <span className={`reply-badge reply-badge--${answer.tone}`}>
                  {(answer.tone === 'yes' || answer.tone === 'partial') && <AnswerIcon attending />}
                  {answer.tone === 'no' && <AnswerIcon attending={false} />}
                  {answer.label}
                </span>
              )}
            </div>
            {(dinner || phone || dietary) && (
              <dl className="reply-summary__details">
                {dinner && (
                  <div>
                    <dt>Dinner</dt>
                    <dd>{dinner}</dd>
                  </div>
                )}
                {phone && (
                  <div>
                    <dt>Mobile</dt>
                    <dd>{phone}</dd>
                  </div>
                )}
                {dietary && (
                  <div>
                    <dt>Dietary</dt>
                    <dd>{dietary}</dd>
                  </div>
                )}
              </dl>
            )}
          </li>
        );
      })}
    </ul>
  );
}

interface FlowProps {
  data: PartyRsvpResponse;
  save: ReturnType<typeof useRsvp>['save'];
  onClose: () => void;
  onBusyChange: (busy: boolean) => void;
}

/** The reply itself. Mounted once the party has loaded, so its state seeds from `data`. */
function ReplyFlow({ data, save, onClose, onBusyChange }: FlowProps) {
  const id = useId();
  const { party, self, menu } = data;
  const eventsBySlug = useMemo(() => new Map(data.events.map((event) => [event.slug, event])), [data.events]);
  const firstStep: Step = party.length > 1 ? 'who' : 'respond';
  const answered = party.some(hasAnswered);
  const [step, setStep] = useState<Step>(answered ? 'review' : firstStep);
  const [selected, setSelected] = useState<Set<string>>(() => new Set([self]));
  const [drafts, setDrafts] = useState<Record<string, Draft>>(() => initialDrafts(party));
  const [problem, setProblem] = useState<Problem | null>(null);
  const [saving, setSaving] = useState(false);
  // Who the last save was for, for the thank-you.
  const [savedFor, setSavedFor] = useState<string[]>([]);
  // Whether "respond" was opened from a guest's pill on the summary, so Back returns there.
  const [fromSummary, setFromSummary] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  const selectedMembers = party.filter((member) => selected.has(member.slug));

  // Each new step starts at the top of the card, with focus on its title for screen readers.
  useLayoutEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    titleRef.current?.closest('.rsvp-card__scroll')?.scrollTo({ top: 0 });
    titleRef.current?.focus({ preventScroll: true });
  }, [step]);

  // Bring a problem into view (the guest's message, or the card's) and put focus on the field to fix.
  useEffect(() => {
    if (!problem) return;
    const message = document.getElementById(`${id}-problem-${problem.guest ?? 'card'}`);
    message?.closest('fieldset')?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus({ preventScroll: true });
    message?.scrollIntoView({ block: 'center' });
  }, [problem, id]);

  useEffect(() => onBusyChange(saving), [saving, onBusyChange]);

  const updateDraft = (slug: string, change: Partial<Draft>) => {
    setDrafts((current) => ({ ...current, [slug]: { ...current[slug], ...change } }));
    if (problem?.guest === slug) setProblem(null);
  };
  const setAll = (member: PartyMemberRsvp, attending: boolean) =>
    updateDraft(member.slug, { responses: Object.fromEntries(member.events.map((slug) => [slug, attending])) });

  const go = (next: Step) => {
    setProblem(null);
    setStep(next);
  };

  /** Back to the saved answers, letting go of anything unsaved. */
  const backToReview = () => {
    setDrafts(initialDrafts(party));
    setSelected(new Set([self]));
    go('review');
  };

  const startChanging = () => {
    setDrafts(initialDrafts(party));
    setSelected(new Set([self]));
    setFromSummary(false);
    go(firstStep);
  };

  /** Straight to one guest's reply, from their "Awaiting reply" pill. */
  const replyFor = (member: PartyMemberRsvp) => {
    setDrafts(initialDrafts(party));
    setSelected(new Set([member.slug]));
    setFromSummary(true);
    go('respond');
  };

  const goToRespond = () => {
    if (selected.size === 0) {
      setProblem({ message: 'Please choose at least one guest.' });
      return;
    }
    go('respond');
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    setProblem(null);
    const guests: GuestRsvpUpdate[] = [];
    for (const member of selectedMembers) {
      if (member.events.length === 0) continue;
      const draft = drafts[member.slug];
      const name = member.first;
      const choice = allChoice(draft, member.events);
      if (choice === undefined) {
        setProblem({ guest: member.slug, field: 'answer', message: `Please choose Accepts or Declines for ${name}.` });
        return;
      }
      // One answer for every event the guest is invited to.
      const responses: Record<string, boolean> = Object.fromEntries(member.events.map((slug) => [slug, choice]));
      const coming = choice;
      const phone = draft.phone.trim();
      if (coming && !phone) {
        setProblem({ guest: member.slug, field: 'phone', message: `Please add a mobile number for ${name}.` });
        return;
      }
      if (phone && !normalizePhone(phone)) {
        setProblem({ guest: member.slug, field: 'phone', message: `Please enter a valid mobile number for ${name}, e.g. 401 555 0123.` });
        return;
      }
      const dinner = needsMeal(menu, member, { ...draft, responses });
      if (dinner && !draft.meal) {
        setProblem({ guest: member.slug, field: 'meal', message: `Please choose a dinner for ${name}.` });
        return;
      }
      // Unticking the box clears the note.
      const dietary = draft.hasDietary ? draft.dietary.replace(/\s+/g, ' ').trim() : '';
      if (dietary.length > DIETARY_MAX_LENGTH) {
        setProblem({
          guest: member.slug,
          field: 'dietary',
          message: `Please keep ${name}’s dietary notes under ${DIETARY_MAX_LENGTH} characters.`,
        });
        return;
      }
      guests.push({
        slug: member.slug,
        responses,
        ...(phone ? { phone } : {}),
        ...(dinner && draft.meal ? { meal: draft.meal } : {}),
        // Only kept for guests who are coming; declining clears it.
        dietary: coming ? dietary : '',
      });
    }
    if (guests.length === 0) {
      setProblem({ message: 'There’s nothing to reply to just yet.' });
      return;
    }

    setSaving(true);
    try {
      const result = await save({ guests });
      setDrafts(initialDrafts(result.party));
      setSavedFor(guests.map((guest) => guest.slug));
      go('done');
    } catch (caught) {
      const apiError = caught instanceof ApiError ? caught : null;
      setProblem({ message: apiError?.message ?? 'Something went wrong. Please try again.', guest: apiError?.guest });
    } finally {
      setSaving(false);
    }
  }

  const cardProblem = problem && !problem.guest && (
    <p className="reply-problem reply-problem--card" id={`${id}-problem-card`} role="alert">
      {problem.message}
    </p>
  );

  if (step === 'review') {
    const pending = party.filter((member) => !hasAnswered(member));
    return (
      <div className="reply-step" key="review">
        <ReplyHeader titleRef={titleRef} title="Your Reply" showReplyBy={pending.length > 0} />
        <ReplySummary members={party} data={data} onReply={replyFor} />
        {pending.length === 0 && RSVP_REPLY_BY && (
          <p className="reply-hint">You can change this until {replyByFormat.format(RSVP_REPLY_BY)}.</p>
        )}
        <div className="reply-actions">
          <button type="button" className="reply-button" onClick={startChanging}>
            Change reply
          </button>
          <button type="button" className="reply-link" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    );
  }

  if (step === 'done') {
    const members = party.filter((member) => savedFor.includes(member.slug));
    const coming = members.some((member) => attendsAny(member.events, member.responses));
    return (
      <div className="reply-step reply-step--done" key="done">
        <ReplyHeader
          titleRef={titleRef}
          kicker="Your reply has been received"
          title={coming ? 'Thank You' : 'We’ll Miss You'}
          showReplyBy={false}
          ornament={<RingsOrnament />}
        />
        <p className="reply-thanks" role="status">
          {coming
            ? 'We can’t wait to celebrate with you in Newport.'
            : 'Thank you for letting us know. You’ll be with us in spirit.'}
        </p>
        <ReplySummary members={members} data={data} />
        <div className="reply-actions">
          <button type="button" className="reply-button" onClick={onClose}>
            Close
          </button>
          <button type="button" className="reply-link" onClick={startChanging}>
            Make a change
          </button>
        </div>
      </div>
    );
  }

  if (step === 'who') {
    return (
      <div className="reply-step" key="who">
        <ReplyHeader titleRef={titleRef} title="Kindly Reply" showReplyBy />
        <fieldset className="reply-who">
          <legend className="reply-lead">For whom are you replying?</legend>
          <div className="reply-who__list">
            {party.map((member) => (
              <ChoiceInput
                key={member.slug}
                type="checkbox"
                name={`${id}-who`}
                checked={selected.has(member.slug)}
                onChange={() => {
                  setProblem(null);
                  setSelected((current) => {
                    const next = new Set(current);
                    if (next.has(member.slug)) next.delete(member.slug);
                    else next.add(member.slug);
                    return next;
                  });
                }}
                className="reply-card-choice reply-card-choice--guest"
              >
                <span className="reply-card-choice__box" aria-hidden="true" />
                <span className="reply-card-choice__name">
                  {displayName(member)}
                  {member.slug === self && <span className="reply-you"> (you)</span>}
                </span>
                <span className="reply-card-choice__meta">{hasAnswered(member) ? 'Replied' : 'Awaiting reply'}</span>
              </ChoiceInput>
            ))}
          </div>
        </fieldset>
        {cardProblem}
        <div className="reply-actions">
          <button type="button" className="reply-button" onClick={goToRespond}>
            Continue
          </button>
          <span className="reply-links">
            {answered && (
              <>
                <button type="button" className="reply-link" onClick={backToReview}>
                  Back
                </button>
                <span aria-hidden="true">·</span>
              </>
            )}
            <button type="button" className="reply-link" onClick={onClose}>
              Close
            </button>
          </span>
        </div>
      </div>
    );
  }

  return (
    <form className="reply-step" key="respond" onSubmit={submit} noValidate>
      <ReplyHeader titleRef={titleRef} title="Kindly Reply" showReplyBy />

      {selectedMembers.map((member) => {
        const draft = drafts[member.slug];
        const name = displayName(member);
        const own = problem?.guest === member.slug ? problem : null;
        const choice = allChoice(draft, member.events);
        const coming = attendsAny(member.events, draft.responses);
        const dinner = needsMeal(menu, member, draft);
        const problemId = `${id}-problem-${member.slug}`;
        const phoneId = `${id}-${member.slug}-phone`;
        const message = own && (
          <p className="reply-problem" id={problemId} role="alert">
            {own.message}
          </p>
        );
        return (
          <fieldset key={member.slug} className={`reply-guest${own ? ' reply-guest--problem' : ''}`}>
            <legend className="reply-guest__name">
              {name}
              {party.length > 1 && member.slug === self && <span className="reply-you"> (you)</span>}
            </legend>

            {member.events.length === 0 ? (
              <p className="reply-hint">{member.first} has no events to reply to yet.</p>
            ) : (
              <AcceptDecline
                name={`${id}-${member.slug}-reply`}
                legend={`${name}’s reply`}
                value={choice}
                onChange={(attending) => setAll(member, attending)}
                invalid={own?.field === 'answer'}
              />
            )}
            {own?.field === 'answer' && message}

            {coming && (
              <div className="reply-field">
                <label className="reply-field__label" htmlFor={phoneId}>
                  Mobile number<span className="sr-only"> for {member.first}</span>
                </label>
                <input
                  id={phoneId}
                  className="reply-field__input"
                  type="tel"
                  inputMode="tel"
                  autoComplete={member.slug === self ? 'tel' : 'off'}
                  placeholder="(401) 555-0123"
                  value={draft.phone}
                  aria-invalid={own?.field === 'phone' || undefined}
                  aria-describedby={own?.field === 'phone' ? problemId : undefined}
                  onChange={(e) => updateDraft(member.slug, { phone: e.target.value })}
                />
                {own?.field === 'phone' && message}
              </div>
            )}

            {dinner && (
              <fieldset className="reply-meal">
                <legend className="reply-field__label">
                  Dinner{menu.event && eventsBySlug.get(menu.event) ? ` at the ${eventsBySlug.get(menu.event)?.name}` : ''}
                </legend>
                <div className={`reply-meal__list reply-meal__list--${Math.min(menu.dishes.length, 4)}`}>
                  {menu.dishes.map((dish) => (
                    <ChoiceInput
                      key={dish.id}
                      name={`${id}-${member.slug}-meal`}
                      checked={draft.meal === dish.id}
                      onChange={() => updateDraft(member.slug, { meal: dish.id })}
                      invalid={own?.field === 'meal'}
                      className="reply-card-choice reply-card-choice--dish"
                    >
                      <span className="reply-card-choice__name">{dish.name}</span>
                      {dish.description && <span className="reply-card-choice__meta">{dish.description}</span>}
                    </ChoiceInput>
                  ))}
                </div>
                {own?.field === 'meal' && message}
              </fieldset>
            )}

            {coming && (
              <div className="reply-dietary">
                <label className="reply-check">
                  <input
                    type="checkbox"
                    className="reply-check__box"
                    checked={draft.hasDietary}
                    aria-controls={draft.hasDietary ? `${id}-${member.slug}-dietary` : undefined}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      updateDraft(member.slug, { hasDietary: checked });
                      if (checked) {
                        const noteId = `${id}-${member.slug}-dietary`;
                        requestAnimationFrame(() => document.getElementById(noteId)?.focus());
                      }
                    }}
                  />
                  <span>
                    Dietary restrictions or allergies<span className="sr-only"> for {member.first}</span>
                  </span>
                </label>
                {draft.hasDietary && (
                  <textarea
                    id={`${id}-${member.slug}-dietary`}
                    className="reply-field__input reply-field__input--text"
                    rows={1}
                    ref={fitToText}
                    maxLength={DIETARY_MAX_LENGTH}
                    placeholder="Dietary"
                    aria-label={`${member.first}’s dietary restrictions or allergies`}
                    value={draft.dietary}
                    aria-invalid={own?.field === 'dietary' || undefined}
                    aria-describedby={own?.field === 'dietary' ? problemId : undefined}
                    onChange={(e) => {
                      fitToText(e.target);
                      updateDraft(member.slug, { dietary: e.target.value });
                    }}
                  />
                )}
                {own?.field === 'dietary' && message}
              </div>
            )}

            {own && !own.field && message}
          </fieldset>
        );
      })}

      {cardProblem}

      <div className="reply-actions">
        <button type="submit" className="reply-button" disabled={saving}>
          {saving ? 'Sending…' : 'Send reply'}
        </button>
        <span className="reply-links">
          {(party.length > 1 || answered) && (
            <>
              <button
                type="button"
                className="reply-link"
                disabled={saving}
                onClick={() => (party.length > 1 && !fromSummary ? go('who') : backToReview())}
              >
                Back
              </button>
              <span aria-hidden="true">·</span>
            </>
          )}
          <button type="button" className="reply-link" disabled={saving} onClick={onClose}>
            Close
          </button>
        </span>
      </div>
    </form>
  );
}

/**
 * The RSVP card's contents, shown in RsvpModal over the page: the reply flow once the party has
 * loaded, or a loading or error message in the same card.
 */
export default function Rsvp({ onClose, onBusyChange }: { onClose: () => void; onBusyChange: (busy: boolean) => void }) {
  const { data, loading, loadError, reload, save } = useRsvp();
  if (data) return <ReplyFlow key={data.self} data={data} save={save} onClose={onClose} onBusyChange={onBusyChange} />;
  return (
    <div className="reply-step">
      <ReplyHeader title="Kindly Reply" showReplyBy />
      {loadError ? (
        <div className="reply-problem reply-problem--card" role="alert">
          <p>{loadError.message}</p>
          <button type="button" className="reply-link" onClick={reload}>
            Try again
          </button>
        </div>
      ) : (
        <p className="reply-lead reply-lead--pending" aria-live="polite">
          {loading ? 'Finding your invitation…' : 'Preparing your reply card…'}
        </p>
      )}
      <div className="reply-actions">
        <button type="button" className="reply-link" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}

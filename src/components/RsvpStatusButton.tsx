import { useNavigate } from 'react-router';
import { RSVP_PATH } from '../config/nav';
import { useRsvp } from '../hooks/useRsvp';
import type { PartyMemberRsvp } from '../rsvp/shared';

type Status =
  { kind: 'reply' } | { kind: 'yes'; label: string; spoken: string } | { kind: 'no'; label: string; spoken: string };

/** A member's all-or-nothing answer: true, false, or undefined if not answered yet. */
const answerOf = (member: PartyMemberRsvp): boolean | undefined => {
  const answers = member.events.map((slug) => member.responses[slug]);
  if (answers.some((a) => a === undefined)) return undefined;
  return answers.some(Boolean);
};

/**
 * What the button shows for the party (only members with events to reply to count):
 * - anyone coming: "attending", with how many when the party is bigger than one;
 * - everyone answered and nobody coming: "not attending";
 * - otherwise (nothing answered yet, or only declines with someone still to reply): "RSVP",
 *   so the remaining guests are still invited to answer.
 */
function partyStatus(party: PartyMemberRsvp[]): Status {
  const invited = party.filter((m) => m.events.length > 0);
  const answers = invited.map(answerOf);
  const coming = answers.filter((a) => a === true).length;
  if (coming > 0) {
    if (invited.length === 1) return { kind: 'yes', label: 'Attending', spoken: 'attending' };
    const label = coming === invited.length ? 'All attending' : `${coming} of ${invited.length} attending`;
    return { kind: 'yes', label, spoken: label.toLowerCase() };
  }
  if (answers.length > 0 && answers.every((a) => a === false)) {
    return { kind: 'no', label: 'Not attending', spoken: 'not attending' };
  }
  return { kind: 'reply' };
}

const Check = () => (
  <svg className="rsvp-status__icon" viewBox="0 0 16 16" aria-hidden="true">
    <path
      d="M3 8.5l3.2 3.2L13 4.8"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const Cross = () => (
  <svg className="rsvp-status__icon" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

const Pencil = () => (
  <svg className="rsvp-status__edit" viewBox="0 0 16 16" aria-hidden="true">
    <path
      d="M10.8 2.7l2.5 2.5-7.6 7.6-3.2.7.7-3.2 7.6-7.6zM9.6 3.9l2.5 2.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
  </svg>
);

/** A scroll flourish that runs out from the button's side: a fine rule, two leaves, and a curl. */
const Flourish = ({ side }: { side: 'left' | 'right' }) => (
  <svg className={`rsvp-flourish rsvp-flourish--${side}`} viewBox="0 0 96 24" aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeLinecap="round">
      <path strokeWidth="1.3" d="M92 12 H30" />
      <path strokeWidth="1.4" d="M30 12 C22 12 17 6 11 7.5 C6 9 6.5 16 11.5 16 C14.5 16 15.5 13 13.5 12" />
    </g>
    <g fill="currentColor">
      <path d="M46 12 Q40 5 33 6 Q38 11 46 12 Z" />
      <path d="M46 12 Q40 19 33 18 Q38 13 46 12 Z" />
      <path d="M88 12 l3 -3 l3 3 l-3 3 Z" />
    </g>
  </svg>
);

/**
 * The Schedule's RSVP button: an ornate "RSVP" (corner studs, side flourishes) until the party has
 * answered, then their answer
 * (filled green with a check, or rose with a cross) and a pencil to change it. Opens the RSVP
 * modal, as the menu's RSVP link does, and follows the shared RSVP data, so it updates as soon as
 * a reply is saved.
 */
export function RsvpStatusButton() {
  const navigate = useNavigate();
  const { data } = useRsvp();
  const status: Status = data ? partyStatus(data.party) : { kind: 'reply' };
  // The studs and flourishes dress up the invitation to reply; an answer is shown plainly.
  const ornate = status.kind === 'reply';

  return (
    <div className={`rsvp-status-wrap rsvp-status-wrap--${status.kind}`}>
      {ornate && <Flourish side="left" />}
      <button
        type="button"
        className={`rsvp-status rsvp-status--${status.kind}`}
        aria-label={status.kind === 'reply' ? 'RSVP' : `RSVP: ${status.spoken}, edit reply`}
        onClick={() => navigate(RSVP_PATH)}
      >
        {ornate &&
          (['tl', 'tr', 'bl', 'br'] as const).map((corner) => (
            <span key={corner} className={`rsvp-status__stud rsvp-status__stud--${corner}`} aria-hidden="true" />
          ))}
        {status.kind === 'reply' ? (
          <span className="rsvp-status__text">RSVP</span>
        ) : (
          <>
            {status.kind === 'yes' ? <Check /> : <Cross />}
            <span className="rsvp-status__text">{status.label}</span>
            <span className="rsvp-status__rule" aria-hidden="true" />
            <Pencil />
          </>
        )}
      </button>
      {ornate && <Flourish side="right" />}
    </div>
  );
}

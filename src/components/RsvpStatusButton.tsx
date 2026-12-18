import { useNavigate } from 'react-router';
import { RSVP_PATH } from '../config/nav';
import { useRsvp } from '../hooks/useRsvp';
import type { PartyMemberRsvp } from '../rsvp/shared';

type Status =
  | { kind: 'reply' }
  | { kind: 'yes'; label: string; spoken: string }
  | { kind: 'no'; label: string; spoken: string };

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
 * - otherwise (nothing answered yet, or only declines with someone still to reply): "Kindly reply",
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
    <path d="M3 8.5l3.2 3.2L13 4.8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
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

/**
 * The Schedule's RSVP button: "Kindly Reply" until the party has answered, then their answer
 * (filled with the muted tone and a check, or pale grey with a cross) and a pencil to change it. Opens the RSVP
 * modal, as the menu's RSVP link does, and follows the shared RSVP data, so it updates as soon as
 * a reply is saved.
 */
export function RsvpStatusButton() {
  const navigate = useNavigate();
  const { data } = useRsvp();
  const status: Status = data ? partyStatus(data.party) : { kind: 'reply' };

  return (
    <button
      type="button"
      className={`rsvp-status rsvp-status--${status.kind}`}
      aria-label={status.kind === 'reply' ? 'RSVP: kindly reply' : `RSVP: ${status.spoken}, edit reply`}
      onClick={() => navigate(RSVP_PATH)}
    >
      {status.kind === 'reply' ? (
        <span className="rsvp-status__text">Kindly Reply</span>
      ) : (
        <>
          {status.kind === 'yes' ? <Check /> : <Cross />}
          <span className="rsvp-status__text">{status.label}</span>
          <span className="rsvp-status__rule" aria-hidden="true" />
          <Pencil />
        </>
      )}
    </button>
  );
}

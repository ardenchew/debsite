import { useState, type FormEvent } from 'react';
import { ApiError } from '../api/client';
import { Layout } from '../components/Layout';
import { displayName } from '../guests/shared';
import { useRsvp } from '../hooks/useRsvp';
import { statusLabel } from '../rsvp/labels';
import { DIETARY_MAX_LENGTH, formatPhone, type GuestRsvpUpdate, type PartyMemberRsvp } from '../rsvp/shared';

/** One member's unsaved answers. Events missing from `responses` are still unanswered. */
interface Draft {
  responses: Record<string, boolean>;
  phone: string;
  dietary: string;
}

const toDraft = (member: PartyMemberRsvp): Draft => ({
  responses: { ...member.responses },
  phone: member.phone ? formatPhone(member.phone) : '',
  dietary: member.dietary ?? '',
});

/**
 * Placeholder RSVP page: one plain form for the whole party, saved with PUT /rsvp. The data flow
 * is the real one; the form is a stand-in to replace with the real design.
 */
export default function Rsvp() {
  const { data, loading, loadError, reload, save } = useRsvp();
  // Drafts start from the saved answers and are only kept for members someone has edited.
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const draftFor = (member: PartyMemberRsvp) => drafts[member.slug] ?? toDraft(member);
  const edit = (member: PartyMemberRsvp, change: Partial<Draft>) => {
    setSaved(false);
    setDrafts((prev) => ({ ...prev, [member.slug]: { ...draftFor(member), ...change } }));
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!data) return;
    const guests: GuestRsvpUpdate[] = data.party
      .filter((member) => drafts[member.slug] && Object.keys(drafts[member.slug].responses).length > 0)
      .map((member) => {
        const draft = drafts[member.slug];
        return { slug: member.slug, responses: draft.responses, phone: draft.phone, dietary: draft.dietary };
      });
    if (guests.length === 0) {
      setError('Answer at least one event first.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await save({ guests });
      setDrafts({});
      setSaved(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const eventName = (slug: string) => data?.events.find((event) => event.slug === slug)?.name ?? slug;

  return (
    <Layout title="RSVP">
      {loading && !data && <p>Loading…</p>}
      {loadError && (
        <p role="alert">
          {loadError.message} <button onClick={reload}>Try again</button>
        </p>
      )}
      {data && (
        <form onSubmit={submit}>
          {data.party.map((member) => {
            const draft = draftFor(member);
            return (
              <fieldset key={member.slug}>
                <legend>
                  {displayName(member)} ({statusLabel(member)})
                </legend>
                {member.events.length === 0 && <p>No events yet.</p>}
                {member.events.map((slug) => (
                  <div key={slug}>
                    {eventName(slug)}:{' '}
                    <label className="inline">
                      <input
                        type="radio"
                        name={`${member.slug}-${slug}`}
                        checked={draft.responses[slug] === true}
                        onChange={() => edit(member, { responses: { ...draft.responses, [slug]: true } })}
                      />
                      Yes
                    </label>
                    <label className="inline">
                      <input
                        type="radio"
                        name={`${member.slug}-${slug}`}
                        checked={draft.responses[slug] === false}
                        onChange={() => edit(member, { responses: { ...draft.responses, [slug]: false } })}
                      />
                      No
                    </label>
                  </div>
                ))}
                <label>
                  Phone (required if attending)
                  <input
                    type="tel"
                    value={draft.phone}
                    onChange={(e) => edit(member, { phone: e.target.value })}
                  />
                </label>
                <label>
                  Dietary restrictions
                  <input
                    value={draft.dietary}
                    maxLength={DIETARY_MAX_LENGTH}
                    onChange={(e) => edit(member, { dietary: e.target.value })}
                  />
                </label>
              </fieldset>
            );
          })}
          <button type="submit" disabled={busy}>
            Save
          </button>
          {saved && <span>Saved!</span>}
          {error && <p role="alert">{error}</p>}
        </form>
      )}
    </Layout>
  );
}

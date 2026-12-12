import { useMemo, useState, type FormEvent } from 'react';
import { ApiError } from '../api/client';
import { EVENT_TIME_ZONE } from '../config/events';
import type { AdminEvent } from '../events/shared';
import { displayName, GUEST_LIMITS, validateGuestInput, type AdminGuest, type GuestInput } from '../guests/shared';
import { statusLabel } from '../rsvp/labels';
import { dishName, type DinnerMenu } from '../rsvp/menu';
import { formatPhone, rsvpStatus } from '../rsvp/shared';
import { AdminDialog } from './AdminDialog';

interface AdminGuestDialogProps {
  /** The guest being edited, or null to add a new one. */
  guest: AdminGuest | null;
  /** Everyone, for the party picker. */
  guests: AdminGuest[];
  /** Every event in schedule order, for the invitations. */
  events: AdminEvent[];
  /** For the name of the main they chose. */
  menu: DinnerMenu;
  onSave: (input: GuestInput) => Promise<unknown>;
  onDelete: () => Promise<void>;
  onClose: () => void;
}

const whenFormatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  timeZone: EVENT_TIME_ZONE,
});

const updatedFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

function initialInput(guest: AdminGuest | null, guests: AdminGuest[]): GuestInput {
  return {
    first: guest?.first ?? '',
    last: guest?.last ?? '',
    nickname: guest?.nickname ?? '',
    events: guest?.events ?? [],
    partyMembers: guest?.partyId
      ? guests.filter((other) => other.partyId === guest.partyId && other.slug !== guest.slug).map((o) => o.slug)
      : [],
  };
}

/** Add or edit a guest: name, party, invitations, and (read-only) their RSVP. */
export function AdminGuestDialog({ guest, guests, events, menu, onSave, onDelete, onClose }: AdminGuestDialogProps) {
  const [input, setInput] = useState<GuestInput>(() => initialInput(guest, guests));
  const [busy, setBusy] = useState<'save' | 'delete' | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Everyone except this guest, by first name, for the party checklist.
  const candidates = useMemo(
    () =>
      guests
        .filter((other) => other.slug !== guest?.slug)
        .sort((a, b) => displayName(a).localeCompare(displayName(b))),
    [guests, guest],
  );
  const eventsBySlug = useMemo(() => new Map(events.map((event) => [event.slug, event])), [events]);

  const set = <K extends keyof GuestInput>(key: K, value: GuestInput[K]) => {
    setInput((current) => ({ ...current, [key]: value }));
    setError(null);
  };

  const fail = (caught: unknown) => {
    setError(caught instanceof ApiError ? caught.message : 'Something went wrong. Please try again.');
    setBusy(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const checked = validateGuestInput(input, new Set(eventsBySlug.keys()));
    if ('error' in checked) {
      setError(checked.error);
      return;
    }
    setBusy('save');
    try {
      await onSave(checked.value);
      onClose();
    } catch (caught) {
      fail(caught);
    }
  };

  const handleDelete = async () => {
    if (!guest) return;
    if (!window.confirm(`Remove ${displayName(guest)}? This also deletes their RSVP and can’t be undone.`)) return;
    setBusy('delete');
    try {
      await onDelete();
      onClose();
    } catch (caught) {
      fail(caught);
    }
  };

  const rsvp = guest?.rsvp;
  const answered = rsvp && Object.keys(rsvp.responses).length > 0;
  const updater = rsvp?.updatedBy ? guests.find((g) => g.slug === rsvp.updatedBy) : undefined;

  return (
    <AdminDialog title={guest ? displayName(guest) : 'New guest'} busy={Boolean(busy)} onClose={onClose}>
      <form className="admin-form" onSubmit={handleSubmit} noValidate>
          <section className="admin-form__section">
            <h3 className="admin-form__heading">Guest</h3>
            <div className="admin-form__row">
              <label className="admin-field">
                <span>First name *</span>
                <input
                  value={input.first}
                  maxLength={GUEST_LIMITS.name}
                  onChange={(e) => set('first', e.target.value)}
                  data-autofocus
                  required
                  autoComplete="off"
                />
              </label>
              <label className="admin-field">
                <span>Last name *</span>
                <input
                  value={input.last}
                  maxLength={GUEST_LIMITS.name}
                  onChange={(e) => set('last', e.target.value)}
                  required
                  autoComplete="off"
                />
              </label>
            </div>
            <label className="admin-field">
              <span>Nickname</span>
              <input
                value={input.nickname}
                maxLength={GUEST_LIMITS.nickname}
                onChange={(e) => set('nickname', e.target.value)}
                autoComplete="off"
              />
            </label>
            {guest?.isAdmin && <p className="admin-form__note">Admin: can open this page.</p>}
          </section>

          <section className="admin-form__section">
            <fieldset className="admin-checks">
              <legend className="admin-form__heading">Party</legend>
              <p className="admin-form__note">
                {input.partyMembers.length === 0
                  ? 'On their own. Tick anyone who should be in their party: party members can RSVP for each other.'
                  : `With ${input.partyMembers.length} other${input.partyMembers.length === 1 ? '' : 's'}. Party members can RSVP for each other.`}
              </p>
              <div className="admin-checks__list">
                {candidates.map((candidate) => {
                  const ticked = input.partyMembers.includes(candidate.slug);
                  // Someone in a different party moves over when ticked.
                  const elsewhere =
                    candidate.partyId && (!guest || candidate.partyId !== guest.partyId)
                      ? guests
                          .filter((g) => g.partyId === candidate.partyId && g.slug !== candidate.slug)
                          .map(displayName)
                      : [];
                  return (
                    <label key={candidate.slug} className="admin-check">
                      <input
                        type="checkbox"
                        checked={ticked}
                        onChange={(e) =>
                          set(
                            'partyMembers',
                            e.target.checked
                              ? [...input.partyMembers, candidate.slug]
                              : input.partyMembers.filter((slug) => slug !== candidate.slug),
                          )
                        }
                      />
                      <span>
                        {displayName(candidate)}
                        {elsewhere.length > 0 && (
                          <span className="admin-check__meta">
                            {ticked ? ' · moves from ' : ' · with '}
                            {elsewhere.join(', ')}
                          </span>
                        )}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </section>

          <section className="admin-form__section">
            <fieldset className="admin-checks">
              <legend className="admin-form__heading">Invited to</legend>
              <div className="admin-checks__list admin-checks__list--short">
                {events.length === 0 && <p className="admin-form__note">No events yet: add them under Events.</p>}
                {events.map((event) => (
                  <label key={event.slug} className="admin-check">
                    <input
                      type="checkbox"
                      checked={input.events.includes(event.slug)}
                      onChange={(e) =>
                        set(
                          'events',
                          e.target.checked
                            ? [...input.events, event.slug]
                            : input.events.filter((slug) => slug !== event.slug),
                        )
                      }
                    />
                    <span>
                      {event.name}
                      <span className="admin-check__meta"> · {whenFormatter.format(new Date(event.start_time))}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </section>

          {guest && rsvp && (
            <section className="admin-form__section">
              <h3 className="admin-form__heading">
                RSVP{' '}
                <span className={`admin-chip admin-chip--${rsvpStatus({ events: guest.events, responses: rsvp.responses })}`}>
                  {statusLabel({ events: guest.events, responses: rsvp.responses })}
                </span>
              </h3>
              {answered ? (
                <>
                  <ul className="admin-rsvp">
                    {guest.events.map((slug) => (
                      <li key={slug}>
                        <span>{eventsBySlug.get(slug)?.name ?? slug}</span>
                        <span className={`admin-rsvp__answer admin-rsvp__answer--${String(rsvp.responses[slug])}`}>
                          {rsvp.responses[slug] === true
                            ? 'Attending'
                            : rsvp.responses[slug] === false
                              ? 'Not attending'
                              : 'No answer'}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <dl className="admin-rsvp__details">
                    <dt>Mobile</dt>
                    <dd>{rsvp.phone ? formatPhone(rsvp.phone) : '—'}</dd>
                    <dt>Dinner</dt>
                    <dd>{dishName(menu, rsvp.meal) ?? '—'}</dd>
                    {rsvp.updatedAt && (
                      <>
                        <dt>Updated</dt>
                        <dd>
                          {updatedFormatter.format(new Date(rsvp.updatedAt))}
                          {rsvp.updatedBy && rsvp.updatedBy !== guest.slug
                            ? ` by ${updater ? displayName(updater) : rsvp.updatedBy}`
                            : ''}
                        </dd>
                      </>
                    )}
                  </dl>
                </>
              ) : (
                <p className="admin-form__note">No response yet.</p>
              )}
            </section>
          )}

          {error && (
            <p className="admin-form__error" role="alert">
              {error}
            </p>
          )}

          <div className="admin-dialog__footer">
            {guest && !guest.isAdmin && (
              <button
                type="button"
                className="admin-button admin-button--danger"
                onClick={handleDelete}
                disabled={Boolean(busy)}
              >
                {busy === 'delete' ? 'Removing…' : 'Remove guest'}
              </button>
            )}
            <button type="button" className="admin-button" onClick={onClose} disabled={Boolean(busy)}>
              Cancel
            </button>
            <button type="submit" disabled={Boolean(busy)}>
              {busy === 'save' ? 'Saving…' : guest ? 'Save' : 'Add guest'}
            </button>
          </div>
        </form>
    </AdminDialog>
  );
}

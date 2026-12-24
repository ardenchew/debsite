import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ApiError } from '../api/client';
import { fetchGuestPassword } from '../api/settings';
import { EVENT_TIME_ZONE } from '../config/events';
import type { AdminEvent } from '../events/shared';
import { displayName, GUEST_LIMITS, PASSWORD_LIMITS, validateGuestInput, type AdminGuest, type GuestInput } from '../guests/shared';
import { useUser } from '../hooks/useUser';
import { statusLabel } from '../rsvp/labels';
import { isMealId, type DinnerMenu, type MealId } from '../rsvp/menu';
import { DIETARY_MAX_LENGTH, formatPhone, rsvpStatus, validateAdminRsvp, type AdminRsvpInput } from '../rsvp/shared';
import { matchesSearch } from '../utils/search';
import { AdminDialog } from './AdminDialog';
import { RevealToggle } from './RevealToggle';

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
  /** Changes the guest's RSVP (after any guest changes are saved). */
  onSaveRsvp: (input: AdminRsvpInput) => Promise<unknown>;
  /** Removes the guest's RSVP. */
  onRemoveRsvp: () => Promise<unknown>;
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

/** The form's starting values. A new guest starts invited to every event; untick any they skip. */
function initialInput(guest: AdminGuest | null, guests: AdminGuest[], events: AdminEvent[]): GuestInput {
  return {
    first: guest?.first ?? '',
    last: guest?.last ?? '',
    nickname: guest?.nickname ?? '',
    events: guest ? guest.events : events.map((event) => event.slug),
    partyMembers: guest?.partyId
      ? guests.filter((other) => other.partyId === guest.partyId && other.slug !== guest.slug).map((o) => o.slug)
      : [],
    password: guest?.password ?? '',
  };
}

/** The RSVP part of the form: one answer for every invited event (all or nothing), phone, dinner, dietary note. */
interface RsvpDraft {
  /** undefined: no answer yet (or an older reply that differs by event). */
  attending: boolean | undefined;
  phone: string;
  meal: MealId | '';
  dietary: string;
}

function initialRsvp(guest: AdminGuest | null, menu: DinnerMenu): RsvpDraft {
  const rsvp = guest?.rsvp;
  const answers = (guest?.events ?? []).map((slug) => rsvp?.responses[slug]);
  const first = answers[0];
  return {
    attending: answers.length > 0 && answers.every((a) => a === first) ? first : undefined,
    phone: rsvp?.phone ? formatPhone(rsvp.phone) : '',
    meal: rsvp && isMealId(menu, rsvp.meal) ? rsvp.meal : '',
    dietary: rsvp?.dietary ?? '',
  };
}

const sameRsvp = (a: RsvpDraft, b: RsvpDraft) =>
  a.attending === b.attending &&
  a.phone.trim() === b.phone.trim() &&
  a.meal === b.meal &&
  a.dietary.trim() === b.dietary.trim();

/** Add or edit a guest: name, party, invitations, and their RSVP (changed or removed here too). */
export function AdminGuestDialog({
  guest,
  guests,
  events,
  menu,
  onSave,
  onSaveRsvp,
  onRemoveRsvp,
  onDelete,
  onClose,
}: AdminGuestDialogProps) {
  const [input, setInput] = useState<GuestInput>(() => initialInput(guest, guests, events));
  const [rsvpStart, setRsvpStart] = useState<RsvpDraft>(() => initialRsvp(guest, menu));
  const [rsvpDraft, setRsvpDraft] = useState<RsvpDraft>(rsvpStart);
  const [busy, setBusy] = useState<'save' | 'delete' | 'remove-rsvp' | null>(null);
  const [error, setError] = useState<string | null>(null);
  // The password a guest without their own signs in with, shown as the field's placeholder. The API
  // never returns the admin password, but this page only opens for someone signed in with it.
  const { user, password: sessionPassword } = useUser();
  const [sharedPassword, setSharedPassword] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const adminSlug = user?.slug;
  useEffect(() => {
    if (!adminSlug || !sessionPassword) return;
    let cancelled = false;
    fetchGuestPassword({ slug: adminSlug, password: sessionPassword }).then(
      (current) => {
        if (!cancelled) setSharedPassword(current.password);
      },
      () => {}, // Only a hint: without it the field is simply blank.
    );
    return () => {
      cancelled = true;
    };
  }, [adminSlug, sessionPassword]);
  // Everyone except this guest, by first name, for the party checklist.
  const candidates = useMemo(
    () =>
      guests
        .filter((other) => other.slug !== guest?.slug)
        .sort((a, b) => displayName(a).localeCompare(displayName(b))),
    [guests, guest],
  );
  const [partyQuery, setPartyQuery] = useState('');
  /** Everyone else in `other`'s party, by name. */
  const partyMates = (other: AdminGuest) =>
    other.partyId ? guests.filter((g) => g.partyId === other.partyId && g.slug !== other.slug) : [];
  // A name matches its own guest and everyone in their party, so typing one name finds the party.
  const shownCandidates = partyQuery.trim()
    ? candidates.filter(
        (candidate) =>
          matchesSearch(candidate, partyQuery) || partyMates(candidate).some((mate) => matchesSearch(mate, partyQuery)),
      )
    : candidates;
  const chosenNames = candidates
    .filter((candidate) => input.partyMembers.includes(candidate.slug))
    .map(displayName);
  const eventsBySlug = useMemo(() => new Map(events.map((event) => [event.slug, event])), [events]);

  const set = <K extends keyof GuestInput>(key: K, value: GuestInput[K]) => {
    setInput((current) => ({ ...current, [key]: value }));
    setError(null);
  };

  const setRsvp = (change: Partial<RsvpDraft>) => {
    setRsvpDraft((current) => ({ ...current, ...change }));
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
    const rsvpChanged = Boolean(guest) && !sameRsvp(rsvpDraft, rsvpStart);
    const rsvpChecked = validateAdminRsvp({ ...rsvpDraft, attending: rsvpDraft.attending ?? null }, menu);
    if (rsvpChanged && 'error' in rsvpChecked) {
      setError(rsvpChecked.error);
      return;
    }
    setBusy('save');
    try {
      await onSave(checked.value);
      if (rsvpChanged && 'value' in rsvpChecked) await onSaveRsvp(rsvpChecked.value);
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

  const handleRemoveRsvp = async () => {
    if (!guest) return;
    if (!window.confirm(`Remove ${displayName(guest)}’s RSVP? Their answer, mobile, dinner and dietary note are cleared.`)) return;
    setBusy('remove-rsvp');
    try {
      await onRemoveRsvp();
      const cleared: RsvpDraft = { attending: undefined, phone: '', meal: '', dietary: '' };
      setRsvpStart(cleared);
      setRsvpDraft(cleared);
      setBusy(null);
    } catch (caught) {
      fail(caught);
    }
  };

  const rsvp = guest?.rsvp;
  const hasRsvp = Boolean(rsvp && (Object.keys(rsvp.responses).length > 0 || rsvp.phone || rsvp.meal));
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
            <div className="admin-password">
              <label className="admin-field">
                <span>Password</span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={input.password ?? ''}
                  placeholder={(guest?.isAdmin ? sessionPassword : sharedPassword) ?? ''}
                  maxLength={PASSWORD_LIMITS.max}
                  onChange={(e) => set('password', e.target.value)}
                  aria-describedby="admin-own-password-note"
                  autoComplete="new-password"
                  autoCapitalize="none"
                  spellCheck={false}
                  disabled={guest?.isAdmin}
                />
              </label>
              {input.password && (
                <RevealToggle
                  className="admin-password__reveal"
                  shown={showPassword}
                  onToggle={() => setShowPassword((shown) => !shown)}
                  disabled={Boolean(busy)}
                />
              )}
            </div>
            <p id="admin-own-password-note" className="admin-form__note">
              {guest?.isAdmin
                ? 'Admin: opens this page with the admin password, changed under Passwords.'
                : 'Leave blank to use the shared guest password. If you set one, only it works for this guest.'}
            </p>
          </section>

          <section className="admin-form__section">
            <fieldset className="admin-checks">
              <legend className="admin-form__heading">Party</legend>
              <p className="admin-form__note">
                {input.partyMembers.length === 0
                  ? 'On their own. Tick anyone who should be in their party: party members can RSVP for each other.'
                  : `With ${chosenNames.join(', ')}. Party members can RSVP for each other.`}
              </p>
              <div className="admin-invite__tools">
                <input
                  type="search"
                  className="admin-search"
                  placeholder="Find a guest or party"
                  aria-label="Filter the party list by name"
                  value={partyQuery}
                  onChange={(e) => setPartyQuery(e.target.value)}
                />
              </div>
              <div className="admin-checks__list">
                {shownCandidates.length === 0 && <p className="admin-form__note">No guests match.</p>}
                {shownCandidates.map((candidate) => {
                  const ticked = input.partyMembers.includes(candidate.slug);
                  // Someone in a different party moves over when ticked.
                  const elsewhere =
                    candidate.partyId && (!guest || candidate.partyId !== guest.partyId)
                      ? partyMates(candidate).map(displayName)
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
              {guest.events.length === 0 ? (
                <p className="admin-form__note">Not invited to any events yet.</p>
              ) : (
                <>
                  <fieldset className="admin-rsvp__answer">
                    <legend className="sr-only">Answer for all {guest.events.length} invited events</legend>
                    {(
                      [
                        [true, 'Accepts'],
                        [false, 'Declines'],
                      ] as const
                    ).map(([value, label]) => (
                      <label key={label} className="admin-check">
                        <input
                          type="radio"
                          name="admin-rsvp-answer"
                          checked={rsvpDraft.attending === value}
                          onChange={() => setRsvp({ attending: value })}
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                    <span className="admin-form__note">
                      {rsvpDraft.attending === undefined
                        ? rsvp && Object.keys(rsvp.responses).length > 0
                          ? 'Their older reply differs by event; choosing one replaces it.'
                          : 'No response yet.'
                        : `For all ${guest.events.length} invited events.`}
                    </span>
                  </fieldset>
                  <div className="admin-form__row">
                    <label className="admin-field">
                      <span>Mobile</span>
                      <input
                        type="tel"
                        value={rsvpDraft.phone}
                        onChange={(e) => setRsvp({ phone: e.target.value })}
                        autoComplete="off"
                      />
                    </label>
                    <label className="admin-field">
                      <span>Dinner</span>
                      <select value={rsvpDraft.meal} onChange={(e) => setRsvp({ meal: e.target.value as MealId | '' })}>
                        <option value="">{rsvp.meal === null && rsvpDraft.attending ? 'Needs a choice' : 'Not chosen'}</option>
                        {menu.dishes.map((dish) => (
                          <option key={dish.id} value={dish.id}>
                            {dish.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <label className="admin-field">
                    <span>Dietary restrictions or allergies</span>
                    <textarea
                      rows={2}
                      maxLength={DIETARY_MAX_LENGTH}
                      value={rsvpDraft.dietary}
                      onChange={(e) => setRsvp({ dietary: e.target.value })}
                    />
                  </label>
                </>
              )}
              <div className="admin-rsvp__footer">
                {rsvp.updatedAt && hasRsvp ? (
                  <p className="admin-form__note">
                    Updated {updatedFormatter.format(new Date(rsvp.updatedAt))}
                    {rsvp.updatedBy && rsvp.updatedBy !== guest.slug
                      ? ` by ${updater ? displayName(updater) : rsvp.updatedBy}`
                      : ''}
                  </p>
                ) : (
                  <span />
                )}
                {hasRsvp && (
                  <button type="button" className="admin-link" onClick={handleRemoveRsvp} disabled={Boolean(busy)}>
                    {busy === 'remove-rsvp' ? 'Removing…' : 'Remove RSVP'}
                  </button>
                )}
              </div>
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

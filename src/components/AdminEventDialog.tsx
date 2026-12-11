import { useMemo, useState, type FormEvent } from 'react';
import { ApiError } from '../api/client';
import { EVENT_TIME_ZONE } from '../config/events';
import {
  CLOUDINARY_ID,
  EVENT_LIMITS,
  eventToInput,
  validateEventInput,
  type AdminEvent,
  type EventInput,
} from '../events/shared';
import { displayName, type AdminGuest } from '../guests/shared';
import { cloudinaryUrl, isCloudinaryId } from '../utils/cloudinary';
import { matchesSearch } from '../utils/search';
import { AdminDialog } from './AdminDialog';

interface AdminEventDialogProps {
  /** The event being edited, or null to add a new one. */
  event: AdminEvent | null;
  /** Everyone, for the invitation checklist. */
  guests: AdminGuest[];
  onSave: (input: EventInput) => Promise<unknown>;
  onDelete: () => Promise<void>;
  onClose: () => void;
}

/** "Sat, Oct 9, 5:00 PM EDT": the resolved time with its zone, so the DST offset is visible. */
const resolvedFormatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  timeZoneName: 'short',
  timeZone: EVENT_TIME_ZONE,
});

const endFormatter = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
  timeZoneName: 'short',
  timeZone: EVENT_TIME_ZONE,
});

function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

/** Image preview that says so when the id doesn't load, instead of showing a broken image. */
function ImagePreview({ publicId }: { publicId: string }) {
  const [failed, setFailed] = useState(false);
  if (!publicId) return null;
  if (!CLOUDINARY_ID.test(publicId) || !isCloudinaryId(publicId)) {
    return (
      <p className="admin-form__note">
        Ids start with <code>debsite/</code>, e.g. <code>debsite/schedule/ceremony</code>.
      </p>
    );
  }
  if (failed) return <p className="admin-form__note">Couldn’t load that image: check the id.</p>;
  return (
    <img
      className="admin-image-preview"
      src={cloudinaryUrl(publicId, { w: 320, c: 'limit' })}
      alt="Preview"
      onError={() => setFailed(true)}
    />
  );
}

/** Add or edit an event: details, image, and exactly who is invited. */
export function AdminEventDialog({ event, guests, onSave, onDelete, onClose }: AdminEventDialogProps) {
  const [input, setInput] = useState<EventInput>(() => eventToInput(event));
  const [busy, setBusy] = useState<'save' | 'delete' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [guestQuery, setGuestQuery] = useState('');
  const sortedGuests = useMemo(
    () => [...guests].sort((a, b) => displayName(a).localeCompare(displayName(b))),
    [guests],
  );
  const visibleGuests = sortedGuests.filter((guest) => matchesSearch(guest, guestQuery));
  const checked = validateEventInput(input);
  const resolved = 'value' in checked ? checked.value : null;

  const set = <K extends keyof EventInput>(key: K, value: EventInput[K]) => {
    setInput((current) => ({ ...current, [key]: value }));
    setError(null);
  };

  const setInvited = (slugs: string[], invited: boolean) => {
    const next = new Set(input.guests);
    for (const slug of slugs) {
      if (invited) next.add(slug);
      else next.delete(slug);
    }
    set('guests', [...next]);
  };

  const fail = (caught: unknown) => {
    setError(caught instanceof ApiError ? caught.message : 'Something went wrong. Please try again.');
    setBusy(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if ('error' in checked) {
      setError(checked.error);
      return;
    }
    setBusy('save');
    try {
      await onSave(input);
      onClose();
    } catch (caught) {
      fail(caught);
    }
  };

  const handleDelete = async () => {
    if (!event) return;
    const answers = Object.keys(event.responses).length;
    const confirmed = window.confirm(
      `Delete ${event.name}? This also removes ${plural(event.invited.length, 'invitation')} and ` +
        `${plural(answers, 'RSVP answer')} for it, and can’t be undone.`,
    );
    if (!confirmed) return;
    setBusy('delete');
    try {
      await onDelete();
      onClose();
    } catch (caught) {
      fail(caught);
    }
  };

  const answerLabel = (slug: string) => {
    if (!event || !input.guests.includes(slug)) return null;
    const answer = event.responses[slug];
    if (answer === undefined) return null;
    return answer ? ' · attending' : ' · not attending';
  };

  const filtered = guestQuery.trim() !== '';

  return (
    <AdminDialog title={event ? event.name : 'New event'} busy={Boolean(busy)} onClose={onClose}>
      <form className="admin-form" onSubmit={handleSubmit} noValidate>
        <section className="admin-form__section">
          <h3 className="admin-form__heading">Event</h3>
          <div className="admin-form__row">
            <label className="admin-field">
              <span>Name *</span>
              <input
                value={input.name}
                maxLength={EVENT_LIMITS.name}
                onChange={(e) => set('name', e.target.value)}
                data-autofocus
                required
                autoComplete="off"
              />
            </label>
            <label className="admin-field">
              <span>Location *</span>
              <input
                value={input.location}
                maxLength={EVENT_LIMITS.location}
                onChange={(e) => set('location', e.target.value)}
                required
                autoComplete="off"
              />
            </label>
          </div>
          <div className="admin-form__row admin-form__row--three">
            <label className="admin-field">
              <span>Date *</span>
              <input type="date" value={input.date} onChange={(e) => set('date', e.target.value)} required />
            </label>
            <label className="admin-field">
              <span>Starts *</span>
              <input
                type="time"
                value={input.startTime}
                onChange={(e) => set('startTime', e.target.value)}
                required
              />
            </label>
            <label className="admin-field">
              <span>Ends</span>
              <input type="time" value={input.endTime} onChange={(e) => set('endTime', e.target.value)} />
            </label>
          </div>
          <p className="admin-form__note">
            {resolved
              ? `${resolvedFormatter.format(resolved.start)}${
                  resolved.end
                    ? ` – ${endFormatter.format(resolved.end)}${input.endTime < input.startTime ? ' the next day' : ''}`
                    : ''
                }`
              : 'Times are Newport time, wherever you’re editing from.'}
          </p>
          <div className="admin-form__row">
            <label className="admin-field">
              <span>Attire</span>
              <input
                value={input.attire}
                maxLength={EVENT_LIMITS.attire}
                onChange={(e) => set('attire', e.target.value)}
                autoComplete="off"
              />
            </label>
            <label className="admin-field">
              <span>Map link</span>
              <input
                type="url"
                value={input.mapLink}
                maxLength={EVENT_LIMITS.mapLink}
                placeholder="https://maps.app.goo.gl/…"
                spellCheck={false}
                onChange={(e) => set('mapLink', e.target.value)}
              />
            </label>
          </div>
          <label className="admin-field">
            <span>Description</span>
            <textarea
              rows={4}
              value={input.description}
              maxLength={EVENT_LIMITS.description}
              onChange={(e) => set('description', e.target.value)}
            />
          </label>
        </section>

        <section className="admin-form__section">
          <h3 className="admin-form__heading">Image</h3>
          <label className="admin-field">
            <span>Cloudinary image id</span>
            <input
              value={input.image}
              maxLength={EVENT_LIMITS.image}
              placeholder="debsite/schedule/…"
              spellCheck={false}
              autoComplete="off"
              onChange={(e) => set('image', e.target.value)}
            />
          </label>
          <ImagePreview key={input.image.trim()} publicId={input.image.trim()} />
        </section>

        <section className="admin-form__section">
          <fieldset className="admin-checks">
            <legend className="admin-form__heading">Invited</legend>
            <p className="admin-form__note">
              {input.guests.length === 0
                ? 'Nobody yet: only invited guests see this event.'
                : `${plural(input.guests.length, 'guest')} invited. Only they see this event.`}
            </p>
            <div className="admin-invite__tools">
              <input
                type="search"
                className="admin-search"
                placeholder="Filter guests"
                aria-label="Filter guests by name"
                value={guestQuery}
                onChange={(e) => setGuestQuery(e.target.value)}
              />
              <button
                type="button"
                className="admin-link"
                onClick={() => setInvited(visibleGuests.map((guest) => guest.slug), true)}
              >
                {filtered ? 'Invite shown' : 'Invite all'}
              </button>
              <button
                type="button"
                className="admin-link"
                onClick={() => setInvited(visibleGuests.map((guest) => guest.slug), false)}
              >
                {filtered ? 'Clear shown' : 'Clear all'}
              </button>
            </div>
            <div className="admin-checks__list">
              {visibleGuests.map((guest) => (
                <label key={guest.slug} className="admin-check">
                  <input
                    type="checkbox"
                    checked={input.guests.includes(guest.slug)}
                    onChange={(e) => setInvited([guest.slug], e.target.checked)}
                  />
                  <span>
                    {displayName(guest)}
                    <span className="admin-check__meta">{answerLabel(guest.slug)}</span>
                  </span>
                </label>
              ))}
              {visibleGuests.length === 0 && <p className="admin-form__note">No guests match.</p>}
            </div>
            {event && (
              <p className="admin-form__note">
                Unticking someone who has answered hides their answer; ticking them again brings it back.
              </p>
            )}
          </fieldset>
        </section>

        {error && (
          <p className="admin-form__error" role="alert">
            {error}
          </p>
        )}

        <div className="admin-dialog__footer">
          {event && (
            <button
              type="button"
              className="admin-button admin-button--danger"
              onClick={handleDelete}
              disabled={Boolean(busy)}
            >
              {busy === 'delete' ? 'Deleting…' : 'Delete event'}
            </button>
          )}
          <button type="button" className="admin-button" onClick={onClose} disabled={Boolean(busy)}>
            Cancel
          </button>
          <button type="submit" disabled={Boolean(busy)}>
            {busy === 'save' ? 'Saving…' : event ? 'Save' : 'Add event'}
          </button>
        </div>
      </form>
    </AdminDialog>
  );
}

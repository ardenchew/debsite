import { useState, type FormEvent } from 'react';
import { ApiError } from '../api/client';
import { saveMenu } from '../api/menu';
import type { AdminEvent } from '../events/shared';
import type { AdminGuest } from '../guests/shared';
import { useUser } from '../hooks/useUser';
import { displayName } from '../guests/shared';
import { attendsDinner, MENU_LIMITS, newMealId, validateMenu, type DinnerMenu, type Dish } from '../rsvp/menu';

interface AdminMenuProps {
  menu: DinnerMenu;
  events: AdminEvent[] | null;
  guests: AdminGuest[] | null;
  onSaved: (menu: DinnerMenu) => void;
}

/**
 * The dinner menu guests choose from when they RSVP: one to four mains (add, remove, rename,
 * describe, reorder), and which event the dinner is (guests attending it must choose). Shows how
 * many have chosen each, who still needs to choose, and everyone's dietary notes for the caterer.
 *
 * Removing a dish that guests chose isn't blocked: their choice is cleared when the menu is saved,
 * the RSVP card asks them to choose again, and they're listed here as needing a choice.
 */
export function AdminMenu({ menu, events, guests, onSaved }: AdminMenuProps) {
  const { user, password } = useUser();
  const [draft, setDraft] = useState<DinnerMenu>(menu);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  const unchanged = JSON.stringify(draft) === JSON.stringify(menu);
  const missingEvent = Boolean(menu.event) && events !== null && !events.some((event) => event.slug === menu.event);

  // Guests coming to dinner, by what they chose.
  const coming = (guests ?? []).filter((guest) =>
    attendsDinner(menu, guest.events, (event) => guest.rsvp.responses[event] === true),
  );
  const chose = (id: string) => coming.filter((guest) => guest.rsvp.meal === id);
  const needChoice = coming.filter((guest) => !guest.rsvp.meal);
  // Dishes on the saved menu that this draft removes, and how many guests chose each.
  const removed = menu.dishes
    .filter((dish) => !draft.dishes.some((d) => d.id === dish.id))
    .map((dish) => ({ dish, count: chose(dish.id).length }))
    .filter(({ count }) => count > 0);

  // Everyone attending anything who left a dietary note.
  const notes = (guests ?? [])
    .filter((guest) => guest.rsvp.dietary && guest.events.some((event) => guest.rsvp.responses[event] === true))
    .map((guest) => ({ name: displayName(guest), note: guest.rsvp.dietary }));

  const change = (dishes: Dish[]) => {
    setDraft((d) => ({ ...d, dishes }));
    setMessage(null);
    setError(null);
  };
  const editDish = (id: Dish['id'], edit: Partial<Dish>) =>
    change(draft.dishes.map((dish) => (dish.id === id ? { ...dish, ...edit } : dish)));
  const move = (index: number, by: -1 | 1) => {
    const dishes = [...draft.dishes];
    [dishes[index], dishes[index + by]] = [dishes[index + by], dishes[index]];
    change(dishes);
  };

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!user || !password) return;
    const checked = validateMenu(draft);
    if ('error' in checked) {
      setError(checked.error);
      return;
    }
    setError(null);
    setSaving(true);
    try {
      const saved = await saveMenu({ slug: user.slug, password }, checked.value);
      setDraft(saved);
      onSaved(saved);
      setMessage(
        removed.length > 0
          ? 'Saved. Guests who chose a removed dish will be asked to choose again.'
          : 'Saved. Guests see the new menu the next time they open their RSVP.',
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t save the menu.');
    } finally {
      setSaving(false);
    }
  }

  async function copyNotes() {
    const text = notes.map(({ name, note }) => `${name}: ${note}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="admin admin-menu" aria-labelledby="admin-menu">
      <h2 id="admin-menu">Dinner</h2>
      <p className="admin-form__note">
        Guests attending the dinner choose one of these mains when they RSVP. There can be{' '}
        {MENU_LIMITS.minDishes} to {MENU_LIMITS.maxDishes}.
      </p>
      {guests && (
        <p className="admin__summary">
          {coming.length} coming to dinner ·{' '}
          {menu.dishes.map((dish) => `${chose(dish.id).length} ${dish.name}`).join(' · ')}
          {needChoice.length > 0 ? ` · ${needChoice.length} need${needChoice.length === 1 ? 's' : ''} a choice` : ''}
        </p>
      )}
      {needChoice.length > 0 && (
        <p className="admin-form__note">Still to choose: {needChoice.map(displayName).join(', ')}.</p>
      )}
      <form className="admin-welcome__form" onSubmit={save}>
        <label className="admin-field admin-menu__event">
          <span>Dinner is served at</span>
          <select
            value={draft.event}
            onChange={(e) => {
              setDraft((d) => ({ ...d, event: e.target.value }));
              setMessage(null);
            }}
          >
            <option value="">Any event (ask everyone who is attending)</option>
            {(events ?? []).map((event) => (
              <option key={event.slug} value={event.slug}>
                {event.name}
              </option>
            ))}
          </select>
        </label>
        {missingEvent && (
          <p className="admin-form__error">
            The dinner’s event was removed, so nobody is asked to choose. Pick another one.
          </p>
        )}
        <ol className="admin-menu__dishes">
          {draft.dishes.map((dish, i) => {
            const count = menu.dishes.some((d) => d.id === dish.id) ? chose(dish.id).length : 0;
            return (
              <li className="admin-menu__dish" key={dish.id}>
                <div className="admin-welcome__signoff">
                  <label className="admin-field">
                    <span>
                      Main {i + 1}
                      {guests && <span className="admin-menu__count"> · {count} chosen</span>}
                    </span>
                    <input
                      value={dish.name}
                      maxLength={MENU_LIMITS.name}
                      onChange={(e) => editDish(dish.id, { name: e.target.value })}
                    />
                  </label>
                  <label className="admin-field">
                    <span>Description (optional)</span>
                    <input
                      value={dish.description}
                      maxLength={MENU_LIMITS.description}
                      onChange={(e) => editDish(dish.id, { description: e.target.value })}
                    />
                  </label>
                </div>
                <div className="admin-menu__tools">
                  <button
                    type="button"
                    className="admin-link"
                    disabled={i === 0}
                    onClick={() => move(i, -1)}
                    aria-label={`Move ${dish.name || `main ${i + 1}`} up`}
                  >
                    Up
                  </button>
                  <button
                    type="button"
                    className="admin-link"
                    disabled={i === draft.dishes.length - 1}
                    onClick={() => move(i, 1)}
                    aria-label={`Move ${dish.name || `main ${i + 1}`} down`}
                  >
                    Down
                  </button>
                  <button
                    type="button"
                    className="admin-link"
                    disabled={draft.dishes.length <= MENU_LIMITS.minDishes}
                    onClick={() => change(draft.dishes.filter((d) => d.id !== dish.id))}
                    aria-label={`Remove ${dish.name || `main ${i + 1}`}`}
                  >
                    Remove
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
        {draft.dishes.length < MENU_LIMITS.maxDishes && (
          <button
            type="button"
            className="admin-button admin-menu__add"
            onClick={() => change([...draft.dishes, { id: newMealId(), name: '', description: '' }])}
          >
            + Add a dish
          </button>
        )}
        {removed.length > 0 && (
          <p className="admin-form__note admin-menu__warning" role="status">
            {removed
              .map(({ dish, count }) => `${count} guest${count === 1 ? '' : 's'} chose ${dish.name}`)
              .join('; ')}
            . Saving clears their choice and asks them to choose again.
          </p>
        )}
        {error && (
          <p className="admin-form__error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" disabled={saving || unchanged}>
          {saving ? 'Saving…' : 'Save'}
        </button>
        {message && (
          <p className="admin-form__note" role="status">
            {message}
          </p>
        )}
      </form>

      {guests && (
        <div className="admin-menu__notes">
          <h3 className="admin-form__heading">Dietary notes</h3>
          {notes.length === 0 ? (
            <p className="admin-form__note">No guest who is coming has left a dietary note yet.</p>
          ) : (
            <>
              <ul className="admin-menu__notes-list">
                {notes.map(({ name, note }) => (
                  <li key={name}>
                    <strong>{name}</strong>: {note}
                  </li>
                ))}
              </ul>
              <button type="button" className="admin-button" onClick={copyNotes}>
                {copied ? 'Copied' : 'Copy list for the caterer'}
              </button>
            </>
          )}
        </div>
      )}
    </section>
  );
}

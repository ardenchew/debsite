import { useState, type FormEvent } from 'react';
import { ApiError } from '../api/client';
import { saveMenu } from '../api/menu';
import type { AdminEvent } from '../events/shared';
import type { AdminGuest } from '../guests/shared';
import { useUser } from '../hooks/useUser';
import { attendsDinner, MENU_LIMITS, validateMenu, type DinnerMenu, type Dish } from '../rsvp/menu';

interface AdminMenuProps {
  menu: DinnerMenu;
  events: AdminEvent[] | null;
  guests: AdminGuest[] | null;
  onSaved: (menu: DinnerMenu) => void;
}

/**
 * The dinner menu guests choose from when they RSVP: the three mains' names and descriptions, and
 * which event the dinner is (guests attending it must choose). Shows how many have chosen each.
 */
export function AdminMenu({ menu, events, guests, onSaved }: AdminMenuProps) {
  const { user, password } = useUser();
  const [draft, setDraft] = useState<DinnerMenu>(menu);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const unchanged = JSON.stringify(draft) === JSON.stringify(menu);
  const missingEvent = Boolean(menu.event) && events !== null && !events.some((event) => event.slug === menu.event);

  // Guests coming to dinner, by what they chose (with "not chosen yet").
  const coming = (guests ?? []).filter((guest) =>
    attendsDinner(menu, guest.events, (event) => guest.rsvp.responses[event] === true),
  );
  const count = (id: string | null) => coming.filter((guest) => guest.rsvp.meal === id).length;

  const editDish = (id: Dish['id'], change: Partial<Dish>) => {
    setDraft((d) => ({ ...d, dishes: d.dishes.map((dish) => (dish.id === id ? { ...dish, ...change } : dish)) }));
    setMessage(null);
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
      setMessage('Saved. Guests see the new menu the next time they open their RSVP.');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t save the menu.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="admin admin-menu" aria-labelledby="admin-menu">
      <h2 id="admin-menu">Dinner</h2>
      <p className="admin-form__note">
        Guests attending the dinner choose one of these three mains when they RSVP.
      </p>
      {guests && (
        <p className="admin__summary">
          {coming.length} coming to dinner ·{' '}
          {menu.dishes.map((dish) => `${count(dish.id)} ${dish.name}`).join(' · ')}
          {count(null) > 0 ? ` · ${count(null)} not chosen yet` : ''}
        </p>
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
        {draft.dishes.map((dish, i) => (
          <div className="admin-welcome__signoff" key={dish.id}>
            <label className="admin-field">
              <span>Main {i + 1}</span>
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
        ))}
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
    </section>
  );
}

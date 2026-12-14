/**
 * The dinner menu guests choose a main course from when they RSVP: one to four dishes, which
 * admins add, remove, rename, describe and reorder on the Admin page, plus which event the dinner
 * is. Stored as JSON in the `dinner_menu` setting. Shared by the site and the Worker, so it stays
 * free of browser- and Worker-only APIs.
 */

/**
 * A dish's id is stored with each guest's choice, so it never changes once made (renaming keeps
 * it). The first menus used `steak`, `salmon` and `veggie`; dishes added later get a random id.
 */
export type MealId = string;

const MEAL_ID_PATTERN = /^[a-z0-9-]{1,32}$/;

export const isMealIdShape = (value: unknown): value is MealId =>
  typeof value === 'string' && MEAL_ID_PATTERN.test(value);

/** Whether `value` is one of this menu's dishes. */
export const isMealId = (menu: DinnerMenu, value: unknown): value is MealId =>
  typeof value === 'string' && menu.dishes.some((dish) => dish.id === value);

/** A fresh id for a newly added dish. */
export const newMealId = () => `dish-${Math.random().toString(36).slice(2, 10)}`;

export interface Dish {
  id: MealId;
  /** What guests see, e.g. "Filet of Beef". */
  name: string;
  /** A short line under the name, e.g. "Red wine jus, pommes purée". May be empty. */
  description: string;
}

export interface DinnerMenu {
  /**
   * Slug of the event the dinner is served at: guests attending it choose a main. Empty = no
   * event picked yet, so anyone attending any event is asked.
   */
  event: string;
  /** One to four dishes, in the order guests see them. */
  dishes: Dish[];
}

export const MENU_LIMITS = { name: 60, description: 120, minDishes: 1, maxDishes: 4 } as const;

/** What shows until an admin saves the menu. PLACEHOLDER COPY: the couple rename them on Admin. */
export const DEFAULT_MENU: DinnerMenu = {
  event: '',
  dishes: [
    { id: 'steak', name: 'Steak', description: '' },
    { id: 'salmon', name: 'Salmon', description: '' },
    { id: 'veggie', name: 'Vegetarian', description: '' },
  ],
};

/**
 * Which of a guest's `events` decides whether they choose a main: the dinner event's slug, 'any'
 * when no dinner event is set (attending anything counts), or null when they aren't invited to it.
 */
export function dinnerEventFor(menu: DinnerMenu, events: string[]): string | 'any' | null {
  if (!menu.event) return 'any';
  return events.includes(menu.event) ? menu.event : null;
}

/** Whether these answers mean the guest is coming to dinner (and so must choose a main). */
export function attendsDinner(menu: DinnerMenu, events: string[], attending: (event: string) => boolean): boolean {
  const dinner = dinnerEventFor(menu, events);
  if (dinner === null) return false;
  if (dinner === 'any') return events.some(attending);
  return attending(dinner);
}

export const dishName = (menu: DinnerMenu, id: string | null | undefined): string | null =>
  menu.dishes.find((dish) => dish.id === id)?.name ?? null;

/** Checks an edited menu; returns it trimmed (dishes in the order given), or an error message. */
export function validateMenu(input: unknown, eventSlugs?: Set<string>): { value: DinnerMenu } | { error: string } {
  const raw = (input ?? {}) as { event?: unknown; dishes?: unknown };
  const text = (v: unknown) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '');
  const event = text(raw.event);
  if (event && eventSlugs && !eventSlugs.has(event)) return { error: 'Choose one of the events for the dinner.' };
  const given = Array.isArray(raw.dishes) ? (raw.dishes as { id?: unknown; name?: unknown; description?: unknown }[]) : [];
  if (given.length < MENU_LIMITS.minDishes) return { error: 'Add at least one dish.' };
  if (given.length > MENU_LIMITS.maxDishes) return { error: `There can be at most ${MENU_LIMITS.maxDishes} dishes.` };
  const dishes: Dish[] = [];
  for (const [index, dish] of given.entries()) {
    const id = dish?.id;
    if (!isMealIdShape(id)) return { error: 'One of the dishes is malformed. Reload the page and try again.' };
    if (dishes.some((d) => d.id === id)) return { error: 'Each dish can only appear once.' };
    const name = text(dish.name);
    const description = text(dish.description);
    if (!name) return { error: `Give dish ${index + 1} a name.` };
    if (name.length > MENU_LIMITS.name) return { error: `Dish names must be under ${MENU_LIMITS.name} characters.` };
    if (description.length > MENU_LIMITS.description) {
      return { error: `Dish descriptions must be under ${MENU_LIMITS.description} characters.` };
    }
    dishes.push({ id, name, description });
  }
  return { value: { event, dishes } };
}

/** Reads the stored setting, falling back to the default for anything missing or malformed. */
export function parseMenu(stored: string | null): DinnerMenu {
  if (!stored) return DEFAULT_MENU;
  try {
    const result = validateMenu(JSON.parse(stored));
    return 'value' in result ? result.value : DEFAULT_MENU;
  } catch {
    return DEFAULT_MENU;
  }
}

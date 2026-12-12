/**
 * The dinner menu guests choose a main course from when they RSVP. There are always three mains
 * (steak, salmon and a vegetarian dish, identified by `MEAL_IDS`); admins edit what each is called
 * and described as, and which event the dinner is, on the Admin page. Stored as JSON in the
 * `dinner_menu` setting. Shared by the site and the Worker, so it stays free of browser- and
 * Worker-only APIs.
 */

/** The three mains. The ids are stored with each RSVP, so they never change; their names can. */
export const MEAL_IDS = ['steak', 'salmon', 'veggie'] as const;
export type MealId = (typeof MEAL_IDS)[number];

export const isMealId = (value: unknown): value is MealId =>
  typeof value === 'string' && (MEAL_IDS as readonly string[]).includes(value);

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
  /** Always the three mains, in `MEAL_IDS` order. */
  dishes: Dish[];
}

export const MENU_LIMITS = { name: 60, description: 120 } as const;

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

/** Checks an edited menu; returns it trimmed (in `MEAL_IDS` order), or an error message. */
export function validateMenu(input: unknown, eventSlugs?: Set<string>): { value: DinnerMenu } | { error: string } {
  const raw = (input ?? {}) as { event?: unknown; dishes?: unknown };
  const text = (v: unknown) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '');
  const event = text(raw.event);
  if (event && eventSlugs && !eventSlugs.has(event)) return { error: 'Choose one of the events for the dinner.' };
  const given = Array.isArray(raw.dishes) ? (raw.dishes as { id?: unknown; name?: unknown; description?: unknown }[]) : [];
  const dishes: Dish[] = [];
  for (const fallback of DEFAULT_MENU.dishes) {
    const dish = given.find((d) => d && d.id === fallback.id);
    const name = text(dish?.name);
    const description = text(dish?.description);
    if (!name) return { error: `Give the ${fallback.name.toLowerCase()} dish a name.` };
    if (name.length > MENU_LIMITS.name) return { error: `Dish names must be under ${MENU_LIMITS.name} characters.` };
    if (description.length > MENU_LIMITS.description) {
      return { error: `Dish descriptions must be under ${MENU_LIMITS.description} characters.` };
    }
    dishes.push({ id: fallback.id, name, description });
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

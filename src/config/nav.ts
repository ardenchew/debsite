export const HOME_PATH = '/home';
export const SCHEDULE_PATH = '/schedule';
export const RSVP_PATH = '/rsvp';
export const INFO_PATH = '/info';
export const PARTY_PATH = '/party';
export const GIFTS_PATH = '/gifts';
export const FAQ_PATH = '/faq';
export const ADMIN_PATH = '/admin';

/**
 * The sections of the one scrolling page, top to bottom. Each has its own hash route (#/home,
 * #/schedule, #/info, #/party, #/gifts, #/faq) that renders the whole page scrolled to it, and `id` is
 * its element id.
 */
export const SECTIONS = [
  { id: 'home', path: HOME_PATH, label: 'Home' },
  { id: 'schedule', path: SCHEDULE_PATH, label: 'Schedule' },
  { id: 'info', path: INFO_PATH, label: 'Info' },
  { id: 'party', path: PARTY_PATH, label: 'Party' },
  { id: 'gifts', path: GIFTS_PATH, label: 'Gifts' },
  { id: 'faq', path: FAQ_PATH, label: 'FAQ' },
] as const;

export type Section = (typeof SECTIONS)[number];

/**
 * Unlabeled stretches of the page that belong to a section for the menu, by element id: scrolling
 * through the welcome letter under the hero keeps Home highlighted, and through Travel and Plan your
 * trip keeps Info highlighted (Info's own element is Accommodations, the first of the three).
 */
export const SECTION_PARTS: Readonly<Record<string, Section['id']>> = { welcome: 'home', travel: 'info', plan: 'info' };

export const sectionForPath = (pathname: string): Section | undefined =>
  SECTIONS.find((section) => section.path === pathname);

/**
 * The menu, in order. Sections scroll the page; RSVP opens its modal over the page (#/rsvp).
 * Admin, its own page, only appears for admins.
 */
export const NAV_ITEMS = [
  { path: HOME_PATH, label: 'Home' },
  { path: SCHEDULE_PATH, label: 'Schedule' },
  { path: RSVP_PATH, label: 'RSVP' },
  { path: INFO_PATH, label: 'Info' },
  { path: PARTY_PATH, label: 'Party' },
  { path: GIFTS_PATH, label: 'Gifts' },
  { path: FAQ_PATH, label: 'FAQ' },
] as const;

/**
 * Location state for a URL change that comes from the guest's own scrolling: the page is already
 * where it should be, so it must not scroll again.
 */
export interface ScrollNavState {
  fromScroll?: boolean;
}

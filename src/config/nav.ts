export const HOME_PATH = '/home';
export const SCHEDULE_PATH = '/schedule';
export const RSVP_PATH = '/rsvp';
export const GIFTS_PATH = '/gifts';
export const ADMIN_PATH = '/admin';

/** The site's pages, in menu order. Admin only appears for admins. */
export const NAV_ITEMS = [
  { path: HOME_PATH, label: 'Home' },
  { path: SCHEDULE_PATH, label: 'Schedule' },
  { path: RSVP_PATH, label: 'RSVP' },
  { path: GIFTS_PATH, label: 'Gifts' },
] as const;

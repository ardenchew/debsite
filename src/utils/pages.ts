/** Rows per page in the admin tables. */
export const ADMIN_PAGE_SIZE = 10;

/**
 * The page numbers to show, 0-based, with null where a run is left out: always the first and last
 * page and the ones beside the current page, e.g. `1 … 4 5 6 … 12`.
 */
export function pageList(current: number, count: number): (number | null)[] {
  const keep = new Set([0, count - 1, current - 1, current, current + 1]);
  const pages: (number | null)[] = [];
  for (let i = 0; i < count; i++) {
    if (keep.has(i)) pages.push(i);
    else if (pages[pages.length - 1] !== null) pages.push(null);
  }
  return pages;
}

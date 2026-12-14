import { ADMIN_PAGE_SIZE, pageList } from '../utils/pages';

/**
 * "Showing 11–20 of 47" and "‹ Prev · 1 2 3 · Next ›" under a table. Prev and Next are never
 * disabled outright (only aria-disabled), so a keyboard user who pages to the end keeps focus on
 * the button they pressed instead of losing it to the page.
 */
export function AdminPager({
  label,
  page,
  total,
  onPage,
}: {
  /** What is being paged, for the nav's name: "Guest pages". */
  label: string;
  /** 0-based current page. */
  page: number;
  total: number;
  onPage: (page: number) => void;
}) {
  const count = Math.ceil(total / ADMIN_PAGE_SIZE);
  if (count <= 1) return null;
  const first = page * ADMIN_PAGE_SIZE + 1;
  const last = Math.min(total, first + ADMIN_PAGE_SIZE - 1);
  const go = (next: number) => {
    if (next >= 0 && next < count && next !== page) onPage(next);
  };

  return (
    <nav className="admin-pager" aria-label={label}>
      <p className="admin-pager__status" aria-live="polite">
        Showing {first}–{last} of {total}
      </p>
      <div className="admin-pager__controls">
        <button
          type="button"
          className="admin-pager__step"
          aria-disabled={page === 0}
          aria-label="Previous page"
          onClick={() => go(page - 1)}
        >
          ‹ Prev
        </button>
        <ul className="admin-pager__pages">
          {pageList(page, count).map((n, i) =>
            n === null ? (
              <li key={`gap-${i}`} className="admin-pager__gap" aria-hidden="true">
                …
              </li>
            ) : (
              <li key={n}>
                <button
                  type="button"
                  className="admin-pager__page"
                  aria-label={`Page ${n + 1}`}
                  aria-current={n === page ? 'page' : undefined}
                  onClick={() => go(n)}
                >
                  {n + 1}
                </button>
              </li>
            ),
          )}
        </ul>
        <button
          type="button"
          className="admin-pager__step"
          aria-disabled={page === count - 1}
          aria-label="Next page"
          onClick={() => go(page + 1)}
        >
          Next ›
        </button>
      </div>
    </nav>
  );
}

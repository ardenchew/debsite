import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { ADMIN_PATH, HOME_PATH, NAV_ITEMS } from '../config/nav';
import { useUser } from '../hooks/useUser';

/**
 * The signed-in frame: a sticky menu, then the page. The one scrolling page passes no title (its
 * sections bring their own headings); a separate page such as Admin passes one, plus `wide` when
 * it needs room for tables.
 *
 * On wide screens the menu is one centered row. On phones it is the couple's names and a "Menu"
 * button that drops a panel of links; the panel closes on any navigation, Esc or a tap outside.
 */
export function Layout({ title, wide, children }: { title?: string; wide?: boolean; children: ReactNode }) {
  const { user, signOut } = useUser();
  const location = useLocation();
  const navRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  // The panel belongs to the location it was opened on, so any navigation (a link, or the URL
  // following the guest's scrolling) closes it without an effect.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === location.key;

  useEffect(() => {
    if (!open) return;
    const close = () => setOpenAt(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      close();
      toggleRef.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) close();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  return (
    <>
      <nav ref={navRef} className={open ? 'nav nav--open' : 'nav'} aria-label="Main">
        <Link to={HOME_PATH} className="nav__brand">
          Debbie &amp; Devin
        </Link>
        <button
          ref={toggleRef}
          type="button"
          className="nav__toggle"
          aria-expanded={open}
          aria-controls="nav-menu"
          onClick={() => setOpenAt(open ? null : location.key)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
        <div id="nav-menu" className="nav__menu">
          <div className="nav__links">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.path} to={item.path}>
                {item.label}
              </NavLink>
            ))}
            {user?.isAdmin && <NavLink to={ADMIN_PATH}>Admin</NavLink>}
          </div>
          <button type="button" className="nav__signout" onClick={signOut}>
            Sign out
          </button>
        </div>
      </nav>
      {title ? (
        <main className={wide ? 'page page--wide' : 'page'}>
          <h1>{title}</h1>
          {children}
        </main>
      ) : (
        <main>{children}</main>
      )}
    </>
  );
}

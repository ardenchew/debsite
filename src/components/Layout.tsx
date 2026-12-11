import type { ReactNode } from 'react';
import { NavLink } from 'react-router';
import { ADMIN_PATH, NAV_ITEMS } from '../config/nav';
import { useUser } from '../hooks/useUser';

/**
 * The signed-in frame: a sticky menu, then the page. The one scrolling page passes no title (its
 * sections bring their own headings); a separate page such as Admin passes one.
 */
export function Layout({ title, children }: { title?: string; children: ReactNode }) {
  const { user, signOut } = useUser();
  return (
    <>
      <nav className="nav" aria-label="Main">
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
      </nav>
      {title ? (
        <main className="page">
          <h1>{title}</h1>
          {children}
        </main>
      ) : (
        <main>{children}</main>
      )}
    </>
  );
}

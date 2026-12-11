import type { ReactNode } from 'react';
import { NavLink } from 'react-router';
import { ADMIN_PATH, NAV_ITEMS } from '../config/nav';
import { useUser } from '../hooks/useUser';

/** Placeholder frame for signed-in pages: a plain menu and the page. Replace with the real design. */
export function Layout({ title, children }: { title: string; children: ReactNode }) {
  const { user, signOut } = useUser();
  return (
    <>
      <nav className="nav">
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.path} to={item.path}>
            {item.label}
          </NavLink>
        ))}
        {user?.isAdmin && <NavLink to={ADMIN_PATH}>Admin</NavLink>}
        <button type="button" onClick={signOut}>
          Sign out
        </button>
      </nav>
      <main className="page">
        <h1>{title}</h1>
        {children}
      </main>
    </>
  );
}

import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { ADMIN_PATH, HOME_PATH, NAV_ITEMS } from '../config/nav';
import { useUser } from '../hooks/useUser';

/** Within this many pixels of the top, the menu sits flat over the hero. */
const TOP_SLACK = 8;
/** The phone layout's media query: keep in step with the nav's phone breakpoint in index.css. */
const PHONE_QUERY = '(max-width: 44rem)';
/** A touch that moves further than this (px) before lifting is a drag, not a tap. */
const TAP_SLOP = 10;
/** After a touch has toggled the menu, ignore the click that follows it for this long (ms). */
const TAP_CLICK_MS = 800;

/**
 * The hero (the couple's photo): once its bottom edge, measured live so it holds at every screen
 * size, rises past the floating card, the script name tucks away.
 */
const TUCK_AFTER = 'home';
/**
 * How far down the screen (px) the hero's bottom must rise: the full floating card's foot. Fixed,
 * not read from the card, because the card shrinks when it tucks and the line must not move with it.
 */
const TUCK_LINE = 120;

interface Chrome {
  /** The guest has scrolled off the top: the menu floats as a card. */
  floating: boolean;
  /** The guest has scrolled past the hero's photo: the card tucks away its script name. */
  tucked: boolean;
}

/** Follows the window's scrolling to decide how the menu presents itself. */
function useScrollChrome(): Chrome {
  const [chrome, setChrome] = useState<Chrome>(() => ({
    floating: typeof window !== 'undefined' && window.scrollY > TOP_SLACK,
    tucked: false,
  }));

  useEffect(() => {
    // Scroll events come at most once a frame, and the state only changes at the two thresholds.
    const update = () => {
      const floating = window.scrollY > TOP_SLACK;
      const hero = document.getElementById(TUCK_AFTER);
      const tucked = floating && hero !== null && hero.getBoundingClientRect().bottom <= TUCK_LINE;
      setChrome((prev) => (prev.floating === floating && prev.tucked === tucked ? prev : { floating, tucked }));
    };
    const first = window.setTimeout(update, 0);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.clearTimeout(first);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return chrome;
}

/** A fine scroll that trails off one side of the script name; CSS mirrors it for the other side. */
function Flourish({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 56 14" width="56" height="14" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeLinecap="round">
        <path strokeWidth="1" d="M6 7 H34 C39 7 41 3 45 3.4 C49 3.8 49.4 9.6 45.4 10 C42.6 10.3 41.6 8 43.4 7.1" />
        <path strokeWidth="0.8" d="M16 9.5 H31" opacity="0.7" />
      </g>
      <path fill="currentColor" d="M3.5 7 L6 4.5 L8.5 7 L6 9.5 Z" />
    </svg>
  );
}

/** The active-tab marker's centrepiece: a tiny brass tennis ball with its two seams. */
function TennisBall({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 10 10" width="10" height="10" aria-hidden="true">
      <circle cx="5" cy="5" r="4.5" fill="currentColor" />
      <path className="nav__ball-seam" fill="none" strokeWidth="0.8" d="M2 1.9 Q4.4 5 2 8.1 M8 1.9 Q5.6 5 8 8.1" />
    </svg>
  );
}

/** A door ajar with an arrow leaving it, in the same fine line as the menu's ornaments. */
function SignOutIcon({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11.5 3.5 H5.5 Q4 3.5 4 5 V15 Q4 16.5 5.5 16.5 H11.5" />
        <path d="M8.5 10 H17" />
        <path d="M14 7 L17 10 L14 13" />
      </g>
    </svg>
  );
}

/**
 * The signed-in frame: the menu, then the page. The one scrolling page passes no title (its
 * sections bring their own headings); a separate page such as Admin passes one, plus `wide` when
 * it needs room for tables.
 *
 * The menu is a card centred on the page: "The Fishers" in script over a row of tabs, with a
 * small sign-out icon at its right. At the very top of the one page it lies flat over the hero,
 * just the tabs with no card, name or icon (the hero has the couple's names). Once the guest
 * scrolls it lifts into a floating card with the script name, which stays over the hero and
 * tucks away once the hero's photo has scrolled past the menu (and comes back above it). A brass
 * rule with a tennis ball slides under the active tab.
 *
 * On phones nothing shows at the very top. The floating card carries the script name with a small
 * chevron beneath it; a tap anywhere on the card drops a panel of links, ending in "Sign out"
 * spelled out. The panel closes on any navigation, Esc or a tap outside.
 */
export function Layout({ title, wide, children }: { title?: string; wide?: boolean; children: ReactNode }) {
  const { user, signOut } = useUser();
  const location = useLocation();
  const navRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const linksRef = useRef<HTMLDivElement>(null);
  const inkRef = useRef<HTMLSpanElement>(null);
  const scrolled = useScrollChrome();
  // The panel belongs to the location it was opened on, so any navigation (a link, or the URL
  // following the guest's scrolling) closes it without an effect.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === location.key;
  // A page with its own title has no hero to sit over, so its menu always floats.
  const floating = scrolled.floating || open || Boolean(title);
  const tucked = scrolled.tucked && !open;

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

  // Slide the active-tab marker under the active link, and keep it there as the row resizes
  // (the fonts loading, the window changing size).
  const isAdmin = Boolean(user?.isAdmin);
  useLayoutEffect(() => {
    const links = linksRef.current;
    const ink = inkRef.current;
    if (!links || !ink) return;
    const place = () => {
      const active = links.querySelector<HTMLElement>('a.active');
      if (!active || active.offsetWidth === 0) {
        ink.classList.remove('nav__ink--on');
        return;
      }
      ink.style.setProperty('--ink-x', `${active.offsetLeft}px`);
      ink.style.setProperty('--ink-w', `${active.offsetWidth}px`);
      ink.style.setProperty('--ink-s', String(active.offsetWidth / 100));
      ink.classList.add('nav__ink--on');
      // The first placement jumps there; later ones slide.
      if (!ink.classList.contains('nav__ink--ready')) {
        window.setTimeout(() => ink.classList.add('nav__ink--ready'), 50);
      }
    };
    place();
    const resizes = new ResizeObserver(place);
    resizes.observe(links);
    let live = true;
    document.fonts?.ready.then(() => live && place());
    return () => {
      live = false;
      resizes.disconnect();
    };
  }, [location.pathname, isAdmin]);

  // On phones the whole floating card, the script name included, opens and closes the panel; the
  // chevron is its keyboard and screen-reader control. Wide screens keep the name as a link home.
  //
  // A touch toggles on lifting, not on `click`: while the page is still gliding from a flick, the
  // phone spends the first tap stopping the scroll and sends no click, which made guests tap
  // twice. Touch events still arrive then. A touch that turns into a drag is cancelled by the
  // browser (pointercancel) or moves past TAP_SLOP, and does nothing. The click that does follow
  // an ordinary tap is then ignored, so the menu doesn't toggle twice.
  const press = useRef<{ id: number; x: number; y: number } | null>(null);
  const touchToggledAt = useRef(-Infinity);
  const onPhoneCard = (target: EventTarget) =>
    floating && window.matchMedia(PHONE_QUERY).matches && !(target as Element).closest('.nav__menu');
  const toggleMenu = () => setOpenAt(open ? null : location.key);

  const onCardPointerDown = (e: ReactPointerEvent<HTMLElement>) => {
    const tap = e.pointerType === 'touch' && onPhoneCard(e.target);
    press.current = tap ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null;
  };
  const onCardPointerUp = (e: ReactPointerEvent<HTMLElement>) => {
    const start = press.current;
    press.current = null;
    if (!start || start.id !== e.pointerId) return;
    if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > TAP_SLOP) return;
    touchToggledAt.current = performance.now();
    toggleMenu();
  };
  const onCardPointerCancel = () => {
    press.current = null;
  };
  // In the capture phase, so it can cancel the name's link before the router follows it.
  const onCardClick = (e: MouseEvent<HTMLElement>) => {
    if (!onPhoneCard(e.target)) return;
    e.preventDefault();
    if (performance.now() - touchToggledAt.current < TAP_CLICK_MS) return;
    toggleMenu();
  };

  const navClass = ['nav', floating && 'nav--floating', tucked && 'nav--tucked', open && 'nav--open']
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <header className={title ? 'masthead masthead--page' : 'masthead'}>
        <nav
          ref={navRef}
          className={navClass}
          aria-label="Main"
          onClickCapture={onCardClick}
          onPointerDown={onCardPointerDown}
          onPointerUp={onCardPointerUp}
          onPointerCancel={onCardPointerCancel}
        >
          <span className="nav__frame" aria-hidden="true" />
          <div className="nav__brand-row">
            <Link to={HOME_PATH} className="nav__brand" tabIndex={floating ? undefined : -1}>
              <Flourish className="nav__flourish" />
              <span className="nav__brand-name">The Fishers</span>
              <Flourish className="nav__flourish nav__flourish--end" />
            </Link>
          </div>
          <button
            ref={toggleRef}
            type="button"
            className="nav__toggle"
            aria-expanded={open}
            aria-controls="nav-menu"
            aria-label={open ? 'Close menu' : 'Menu'}
            tabIndex={floating ? undefined : -1}
          >
            <svg className="nav__chevron" viewBox="0 0 24 12" width="24" height="12" aria-hidden="true">
              <path d="M4 3 L12 9 L20 3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <div id="nav-menu" className="nav__menu">
            <div ref={linksRef} className="nav__links">
              {NAV_ITEMS.map((item) => (
                <NavLink key={item.path} to={item.path}>
                  {item.label}
                </NavLink>
              ))}
              {isAdmin && <NavLink to={ADMIN_PATH}>Admin</NavLink>}
              <span ref={inkRef} className="nav__ink" aria-hidden="true">
                <span className="nav__ink-rule" />
                <TennisBall className="nav__ink-ball" />
              </span>
            </div>
            <span className="nav__panel-rule" aria-hidden="true" />
            <button type="button" className="nav__signout" title="Sign out" onClick={signOut}>
              <SignOutIcon className="nav__signout-icon" />
              <span className="nav__signout-label">Sign out</span>
            </button>
          </div>
        </nav>
      </header>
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

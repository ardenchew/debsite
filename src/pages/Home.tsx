import { useCallback, useEffect, useRef } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { Layout } from '../components/Layout';
import { RsvpModal } from '../components/RsvpModal';
import { HOME_PATH, RSVP_PATH, SECTION_PARTS, SECTIONS, sectionForPath, type ScrollNavState, type Section } from '../config/nav';
import { FaqSection } from '../sections/FaqSection';
import { GiftsSection } from '../sections/GiftsSection';
import { Hero } from '../sections/Hero';
import { AccommodationsSection, TravelSection } from '../sections/InfoSections';
import { PlanSection } from '../sections/PlanSection';
import { ScheduleSection } from '../sections/ScheduleSection';
import { WelcomeSection } from '../sections/WelcomeSection';
import { prefersReducedMotion } from '../utils/motion';

/**
 * The line, as a viewport `rootMargin`, that decides which section is "in view": the one crossing
 * 40% of the way down the screen.
 */
const ACTIVE_LINE = '-40% 0px -59% 0px';

/** Stop re-aligning a deep link after this long, or as soon as the guest scrolls themselves. */
const SETTLE_MS = 4000;
/** Ignore the scroll observer this long after a nav jump, in case `scrollend` never comes. */
const JUMP_MS = 1200;

type Action = 'jump' | 'land' | 'none';

function scrollToSection(section: Section, behavior: ScrollBehavior) {
  if (section.id === 'home') window.scrollTo({ top: 0, behavior });
  else document.getElementById(section.id)?.scrollIntoView({ behavior, block: 'start' });
}

/**
 * The signed-in site: one scrolling page of sections (Home, Schedule, Info, Gifts, FAQ), with RSVP
 * as a modal over it. Every section route (#/home, #/schedule, #/info, #/gifts, #/faq) and #/rsvp
 * renders this page.
 *
 * - A route change from the menu scrolls to its section: smoothly from the page, instantly on a
 *   fresh load (a deep link or a refresh), which keeps re-aligning while the content above loads.
 * - As the guest scrolls, the section in view replaces the URL (no new history entries), so the
 *   menu highlights it and a refresh lands there.
 * - #/rsvp opens the modal and leaves the page where it was; closing it goes back to the section
 *   the guest was on, or to Home for a direct link.
 */
export default function Home() {
  const location = useLocation();
  const navigate = useNavigate();
  const section = sectionForPath(location.pathname);
  const rsvpOpen = location.pathname === RSVP_PATH;
  const fromScroll = (location.state as ScrollNavState | null)?.fromScroll === true;

  /** The path before this one, while this page has been showing (null on a fresh load). */
  const previousPath = useRef<string | null>(null);
  /** The navigation already handled, so StrictMode's second effect run repeats it, not re-decides. */
  const handled = useRef<{ key: string; action: Action } | null>(null);
  /** Whether the modal was opened from this page, so closing it can step back in history. */
  const rsvpFromPage = useRef(false);
  /** The current path, for the scroll observer. */
  const pathRef = useRef(location.pathname);
  /** A nav jump is under way: the observer must not fight it. */
  const jumping = useRef(false);

  useEffect(() => {
    let action: Action;
    if (handled.current?.key === location.key) {
      action = handled.current.action;
    } else {
      const previous = previousPath.current;
      if (rsvpOpen) rsvpFromPage.current = previous !== null && sectionForPath(previous) !== undefined;
      // Arriving from the modal (closing it, or Back) or from the guest's own scrolling: stay put.
      if (!section || fromScroll || previous === RSVP_PATH) action = 'none';
      else action = previous === null ? 'land' : 'jump';
      handled.current = { key: location.key, action };
      previousPath.current = location.pathname;
    }
    pathRef.current = location.pathname;
    if (!section || action === 'none') return;

    if (action === 'land') {
      // A fresh load: go straight there, and keep it there while images and events above it load,
      // until the guest scrolls on their own.
      scrollToSection(section, 'auto');
      if (section.id === 'home') return;
      const realign = () => scrollToSection(section, 'auto');
      const resizes = new ResizeObserver(realign);
      resizes.observe(document.body);
      const stop = () => {
        resizes.disconnect();
        window.clearTimeout(timer);
        for (const type of USER_SCROLL_EVENTS) window.removeEventListener(type, stop);
      };
      const timer = window.setTimeout(stop, SETTLE_MS);
      for (const type of USER_SCROLL_EVENTS) window.addEventListener(type, stop, { passive: true });
      return stop;
    }

    // A menu jump within the page.
    const smooth = !prefersReducedMotion();
    jumping.current = smooth;
    scrollToSection(section, smooth ? 'smooth' : 'auto');
    if (!smooth) return;
    const done = () => {
      jumping.current = false;
      window.clearTimeout(timer);
      window.removeEventListener('scrollend', done);
    };
    const timer = window.setTimeout(done, JUMP_MS);
    window.addEventListener('scrollend', done);
    return done;
  }, [location.key, location.pathname, section, rsvpOpen, fromScroll]);

  // Follow the guest's scrolling: the section crossing the active line becomes the URL.
  useEffect(() => {
    const crossing = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) crossing.add(entry.target.id);
          else crossing.delete(entry.target.id);
        }
        // An unlabeled part (the welcome letter) counts as the section it belongs to.
        const sectionIds = new Set([...crossing].map((id) => SECTION_PARTS[id] ?? id));
        const inView = SECTIONS.find((s) => sectionIds.has(s.id));
        if (!inView || jumping.current) return;
        const path = pathRef.current;
        // Leave the URL alone while the modal is open, or off the page's routes.
        if (!sectionForPath(path) || path === inView.path) return;
        const state: ScrollNavState = { fromScroll: true };
        navigate(inView.path, { replace: true, state });
      },
      { rootMargin: ACTIVE_LINE },
    );
    for (const id of [...SECTIONS.map((s) => s.id), ...Object.keys(SECTION_PARTS)]) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [navigate]);

  const closeRsvp = useCallback(() => {
    if (rsvpFromPage.current) navigate(-1);
    else navigate(HOME_PATH, { replace: true });
  }, [navigate]);

  if (!section && !rsvpOpen) return <Navigate to="/" replace />;

  return (
    <Layout>
      <Hero />
      <WelcomeSection />
      <ScheduleSection />
      <AccommodationsSection />
      <TravelSection />
      <PlanSection />
      <GiftsSection />
      <FaqSection />
      {rsvpOpen && <RsvpModal onClose={closeRsvp} />}
    </Layout>
  );
}

const USER_SCROLL_EVENTS = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;

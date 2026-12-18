import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { Layout } from '../components/Layout';
import { RsvpModal } from '../components/RsvpModal';
import {
  RSVP_PATH,
  SCHEDULE_PATH,
  SECTION_PARTS,
  SECTIONS,
  sectionForPath,
  type ScrollNavState,
  type Section,
} from '../config/nav';
import { FaqSection } from '../sections/FaqSection';
import { GiftsSection } from '../sections/GiftsSection';
import { Hero } from '../sections/Hero';
import { AccommodationsSection, TravelSection } from '../sections/InfoSections';
import { PartySection } from '../sections/PartySection';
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
 * The signed-in site: one scrolling page of sections (Home, Schedule, Info, Party, Gifts, FAQ), with
 * RSVP as a modal over it. Every section route (#/home, #/schedule, #/info, #/party, #/gifts, #/faq)
 * and #/rsvp renders this page.
 *
 * - A route change from the menu scrolls to its section: smoothly from the page, instantly on a
 *   fresh load (a deep link or a refresh), which keeps re-aligning while the content above loads.
 * - As the guest scrolls, the section in view replaces the URL (no new history entries), so the
 *   menu highlights it and a refresh lands there.
 * - #/rsvp first scrolls to the Schedule (smoothly from the page, instantly on a fresh load), then
 *   opens the modal there; closing it leaves the guest on the Schedule.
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
  /** Whether the modal was opened from this page (scroll to the Schedule smoothly) or by a fresh load. */
  const rsvpFromPage = useRef(false);
  /** The current path, for the scroll observer. */
  const pathRef = useRef(location.pathname);
  /** A nav jump is under way: the observer must not fight it. */
  const jumping = useRef(false);
  /** The #/rsvp navigation whose scroll to the Schedule has finished, so its modal can open. */
  const [rsvpReadyKey, setRsvpReadyKey] = useState<string | null>(null);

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

  // #/rsvp: bring the Schedule into view, then open the modal over it.
  useEffect(() => {
    if (!rsvpOpen) return;
    const key = location.key;
    const schedule = document.getElementById('schedule');
    const scheduleSection = sectionForPath(SCHEDULE_PATH);
    const open = () => setRsvpReadyKey(key);
    if (!schedule || !scheduleSection) {
      const frame = requestAnimationFrame(open);
      return () => cancelAnimationFrame(frame);
    }
    const margin = parseFloat(getComputedStyle(schedule).scrollMarginTop) || 0;
    const there = Math.abs(schedule.getBoundingClientRect().top - margin) < 2;
    const smooth = rsvpFromPage.current && !there && !prefersReducedMotion();
    if (!smooth) {
      if (!there) scrollToSection(scheduleSection, 'auto');
      const frame = requestAnimationFrame(open);
      return () => cancelAnimationFrame(frame);
    }
    jumping.current = true;
    scrollToSection(scheduleSection, 'smooth');
    const done = () => {
      jumping.current = false;
      window.clearTimeout(timer);
      window.removeEventListener('scrollend', done);
      open();
    };
    const timer = window.setTimeout(done, JUMP_MS);
    window.addEventListener('scrollend', done);
    return () => {
      jumping.current = false;
      window.clearTimeout(timer);
      window.removeEventListener('scrollend', done);
    };
  }, [location.key, rsvpOpen]);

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

  // Closing leaves the guest where the modal opened, on the Schedule, without jumping anywhere.
  const closeRsvp = useCallback(() => {
    const state: ScrollNavState = { fromScroll: true };
    navigate(SCHEDULE_PATH, { replace: true, state });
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
      <PartySection />
      <GiftsSection />
      <FaqSection />
      {rsvpOpen && rsvpReadyKey === location.key && <RsvpModal onClose={closeRsvp} />}
    </Layout>
  );
}

const USER_SCROLL_EVENTS = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;

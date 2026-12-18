import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { ApiError } from '../api/client';
import { fetchMe, lookupGuests } from '../api/guests';
import { FrameCorner, FrameCrest, FrameDivider } from '../components/FrameOrnaments';
import { HERO_PHOTO } from '../config/heroPhoto';
import { HOME_PATH } from '../config/nav';
import type { GuestName } from '../guests/shared';
import { useUser } from '../hooks/useUser';
import { cloudinaryUrl } from '../utils/cloudinary';

/** How long the card fades out after a successful sign-in before Home opens beneath the painting. */
const EXIT_TO_HOME_MS = 360;

/**
 * Leaves a copy of the painting over the page as Home opens, fading away to reveal it (see
 * .signin-handoff), so the watercolor dissolves straight into Home with no blank page between.
 * It lives on <body> because this page unmounts as Home mounts, and removes itself.
 */
function handOffPainting(root: HTMLElement) {
  const overlay = document.createElement('div');
  overlay.className = 'signin-handoff';
  overlay.setAttribute('aria-hidden', 'true');
  const sky = root.style.getPropertyValue('--signin-sky');
  if (sky) overlay.style.setProperty('--signin-sky', sky);
  root.querySelectorAll('.signin__backdrop, .signin__painting').forEach((layer) => overlay.append(layer.cloneNode(true)));
  document.body.append(overlay);
  const remove = () => overlay.remove();
  overlay.addEventListener('animationend', remove, { once: true });
  window.setTimeout(remove, 2000);
}

/**
 * The venue watercolor, 2160x1410 on Cloudinary, cut to inside its torn paper edge (and short of the
 * half flag at its right) so it can fill the screen. The proportions in .signin__painting are of
 * this cut: a picture framed differently needs both changed.
 */
const PAINTING = { x: 100, y: 100, w: 1860, h: 1200 };
const WATERCOLOR = (w: number, f: 'avif' | 'jpg') =>
  cloudinaryUrl('debsite/watercolor_sign_in', { crop: PAINTING, w, c: 'limit', f });
const srcSet = (f: 'avif' | 'jpg') => [1000, 1400, PAINTING.w].map((w) => `${WATERCOLOR(w, f)} ${w}w`).join(', ');
/** Its width as drawn (see .signin__painting): the screen's, or on tall screens about its height. */
const PAINTING_SIZES = 'max(100vw, 95vh)';

/**
 * Whether to put the cursor in the name field on arrival: only with a mouse or trackpad. On a phone
 * that would open the keyboard over the watercolor before the guest has seen it.
 */
const canAutoFocusOnArrival = () =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/**
 * While the sign-in page is open: the `signin-page` class on <html> (court color past the page, no
 * rubber-band scrolling) and a sky-colored theme-color, which Safari before 26 and Chrome use for
 * the status bar or toolbar (Safari 26 reads the .signin__edge bands instead). Both are put back
 * when the page closes.
 */
function useSignInPageChrome() {
  useEffect(() => {
    const html = document.documentElement;
    html.classList.add('signin-page');
    const sky = getComputedStyle(html).getPropertyValue('--color-painting-sky').trim();
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const previous = meta?.content ?? null;
    const created = !meta;
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.append(meta);
    }
    if (sky) meta.content = sky;
    return () => {
      html.classList.remove('signin-page');
      if (created) meta.remove();
      else if (previous !== null) meta.content = previous;
    };
  }, []);
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The small arrow that appears inside a field once something is typed, to submit it. */
function SubmitArrow({ label, disabled }: { label: string; disabled: boolean }) {
  return (
    <button type="submit" className="signin__go" aria-label={label} title={label} disabled={disabled}>
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path d="M4 12 H19 M13.5 6.5 L19 12 L13.5 17.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

/**
 * The eye that shows or hides the password, as on wed: it appears once something is typed, and a
 * click leaves focus (and the caret) in the field rather than moving it to the eye.
 */
function RevealToggle({ shown, onToggle, disabled }: { shown: boolean; onToggle: () => void; disabled: boolean }) {
  return (
    <button
      type="button"
      className="signin__reveal"
      aria-label={shown ? 'Hide password' : 'Show password'}
      aria-pressed={shown}
      onPointerDown={(e) => e.preventDefault()}
      onClick={onToggle}
      disabled={disabled}
    >
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z" />
        <circle cx="12" cy="12" r="2.75" />
        {shown && <path d="M4 20 20 4" />}
      </svg>
    </button>
  );
}

/**
 * Sign-in, following wed's landing page (without its "Enter" step: the name field shows at once).
 * The guest types their name (or picks themself if several guests match), then enters the
 * password: the shared guest password, or the admin password for admins. A wrong password clears
 * the field; "Not you?" starts over. On success the page fades out and Home opens. A guest who is
 * already signed in goes straight to Home.
 */
export default function SignIn() {
  const { user, signIn } = useUser();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  // The name field takes focus on arrival with a mouse, or once the guest asks for it again.
  const [focusName, setFocusName] = useState(canAutoFocusOnArrival);
  useSignInPageChrome();
  const [matches, setMatches] = useState<GuestName[] | null>(null);
  const [chosen, setChosen] = useState<GuestName | null>(null);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [exiting, setExiting] = useState(false);
  const passwordRef = useRef<HTMLInputElement>(null);
  const [revealPassword, setRevealPassword] = useState(false);
  // Where the caret was when the eye was pressed: swapping the field's type can move it to the start.
  const caretRef = useRef<[number | null, number | null] | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  // Where the card ends (plus a little air), so the painting can grow on wide screens without the
  // clubhouse reaching the card. See .signin__painting.
  useLayoutEffect(() => {
    const root = rootRef.current;
    const frame = frameRef.current;
    if (!root || !frame) return;
    const measure = () => {
      const bottom = frame.offsetTop + frame.offsetHeight;
      root.style.setProperty('--signin-sky', `${Math.round(bottom + 12)}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const input = passwordRef.current;
    const caret = caretRef.current;
    caretRef.current = null;
    if (!input || !caret) return;
    input.focus();
    input.setSelectionRange(caret[0] ?? input.value.length, caret[1] ?? input.value.length);
  }, [revealPassword]);

  // Home's photo loads while the guest is signing in, so the painting never dissolves into a blank.
  useEffect(() => {
    const photo = new Image();
    photo.fetchPriority = 'low';
    // sizes and srcset before src, so only the one chosen file is fetched.
    photo.sizes = HERO_PHOTO.sizes;
    photo.srcset = HERO_PHOTO.srcSet;
    photo.src = HERO_PHOTO.src;
  }, []);

  useEffect(() => {
    if (!exiting) return;
    const reduced = prefersReducedMotion();
    const timer = window.setTimeout(() => {
      if (!reduced && rootRef.current) handOffPainting(rootRef.current);
      navigate(HOME_PATH, { replace: true });
    }, reduced ? 0 : EXIT_TO_HOME_MS);
    return () => window.clearTimeout(timer);
  }, [exiting, navigate]);

  // A guest who is already signed in skips this page. `exiting` is set in the same update as
  // signIn(), so a fresh sign-in plays its fade instead.
  if (user && !exiting) return <Navigate to={HOME_PATH} replace />;

  const busy = loading || exiting;

  async function findName(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    setLoading(true);
    try {
      const found = await lookupGuests(name.trim());
      setMatches(found);
      if (found.length === 0) setError('Name not found. Please check your spelling and try again.');
      if (found.length === 1) setChosen(found[0]);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function checkPassword(e: FormEvent) {
    e.preventDefault();
    if (!chosen) return;
    setError('');
    if (!password.trim()) {
      setError('Please enter your password.');
      return;
    }
    setLoading(true);
    try {
      const profile = await fetchMe({ slug: chosen.slug, password });
      signIn(profile, password);
      setExiting(true);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError('Incorrect password. Please try again.');
        setPassword('');
        // Clearing the field hides the arrow; if it had focus, put the guest back in the field.
        passwordRef.current?.focus();
      } else {
        setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  function startOver() {
    setFocusName(true);
    setRevealPassword(false);
    setName('');
    setMatches(null);
    setChosen(null);
    setPassword('');
    setError('');
  }

  function searchAgain() {
    setFocusName(true);
    setMatches(null);
    setError('');
  }

  // Always rendered, so an error appearing never changes the card's size.
  const message = (
    <p className="signin__message" role="alert">
      {error}
    </p>
  );

  const picture = (className: string) => (
    <picture className={className} aria-hidden="true">
      <source type="image/avif" srcSet={srcSet('avif')} sizes={PAINTING_SIZES} />
      <img src={WATERCOLOR(PAINTING.w, 'jpg')} srcSet={srcSet('jpg')} sizes={PAINTING_SIZES} alt="" />
    </picture>
  );

  return (
    <div ref={rootRef} className={`signin${exiting ? ' signin--exit' : ''}`}>
      {/* A soft, blurred copy fills the screen; the painting itself sits in front, edges feathered. */}
      {picture('signin__backdrop')}
      <div className="signin__painting" aria-hidden="true">
        {picture('signin__mirror signin__mirror--left')}
        {picture('signin__canvas')}
        {picture('signin__mirror signin__mirror--right')}
      </div>
      <div className="signin__scrim" aria-hidden="true" />
      <div className="signin__edge signin__edge--top" aria-hidden="true" />
      <div className="signin__edge signin__edge--bottom" aria-hidden="true" />

      <div ref={frameRef} className="signin__frame">
        {/* The card's linen paper, as on the RSVP card, for the ornaments that cover its edges. */}
        <svg className="rsvp-linen" aria-hidden="true">
          <pattern id="signin-linen" width="200" height="200" patternUnits="userSpaceOnUse">
            <rect width="200" height="200" />
            <image href="/img/linen.png" width="200" height="200" />
          </pattern>
        </svg>
        <FrameCrest className="signin__crest signin__crest--top" emblem="rings" />
        <main className="signin__card" aria-label="Sign in">
          <FrameCorner className="signin__corner signin__corner--tl" />
          <FrameCorner className="signin__corner signin__corner--tr" />
          <FrameCorner className="signin__corner signin__corner--bl" />
          <FrameCorner className="signin__corner signin__corner--br" />

          <h1 className="signin__title">Debbie &amp; Devin</h1>
          <p className="signin__request">
            <span>request the honour of your presence</span> <span>to celebrate their marriage</span>
          </p>
          <p className="signin__venue">Newport, Rhode Island</p>
          <FrameDivider className="signin__divider" />

          {/* A fixed-height area: every step fits in the same space, so the card never resizes. */}
          <div className="signin__steps">
            {!chosen && !(matches && matches.length > 1) && (
              <form className="signin__step" key="name" onSubmit={findName} noValidate>
                <label className="signin__label" htmlFor="signin-name">
                  Kindly enter your name to find your invitation
                </label>
                <div className="signin__field">
                  <input
                    id="signin-name"
                    className="signin__input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    autoComplete="name"
                    enterKeyHint="search"
                    readOnly={busy}
                    autoFocus={focusName}
                  />
                  {name.trim() && <SubmitArrow label="Find my invitation" disabled={busy} />}
                </div>
                {loading ? <p className="signin__message signin__message--pending">Searching…</p> : message}
              </form>
            )}

            {!chosen && matches && matches.length > 1 && (
              <div className="signin__step" key="choose">
                <p className="signin__label">Which of our guests are you?</p>
                <ul className="signin__choices">
                  {matches.map((match) => (
                    <li key={match.slug}>
                      <button type="button" className="signin__choice" onClick={() => setChosen(match)}>
                        {match.name}
                      </button>
                    </li>
                  ))}
                </ul>
                <button type="button" className="signin__link" onClick={searchAgain}>
                  Search again
                </button>
              </div>
            )}

            {chosen && (
              <form className="signin__step" key="password" onSubmit={checkPassword} noValidate>
                <p className="signin__guest">
                  <span className="signin__guest-name">{chosen.name}</span>
                  <button type="button" className="signin__link" onClick={startOver} disabled={busy}>
                    Not you?
                  </button>
                </p>
                <div className="signin__field">
                  <input
                    id="signin-password"
                    ref={passwordRef}
                    className="signin__input"
                    type={revealPassword ? 'text' : 'password'}
                    aria-label="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    autoComplete="current-password"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    enterKeyHint="go"
                    readOnly={busy}
                    autoFocus
                  />
                  {password && (
                    <RevealToggle
                      shown={revealPassword}
                      onToggle={() => {
                        const input = passwordRef.current;
                        if (input) caretRef.current = [input.selectionStart, input.selectionEnd];
                        setRevealPassword((shown) => !shown);
                      }}
                      disabled={busy}
                    />
                  )}
                  {password && <SubmitArrow label="Sign in" disabled={busy} />}
                </div>
                {loading ? <p className="signin__message signin__message--pending">Signing in…</p> : message}
              </form>
            )}
          </div>
        </main>
        <FrameCrest className="signin__crest signin__crest--bottom" emblem="tennis-ball" flip />
      </div>
    </div>
  );
}

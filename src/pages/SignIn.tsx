import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { ApiError } from '../api/client';
import { fetchMe, lookupGuests } from '../api/guests';
import { FrameCorner, FrameCrest, FrameDivider } from '../components/FrameOrnaments';
import { HOME_PATH } from '../config/nav';
import type { GuestName } from '../guests/shared';
import { useUser } from '../hooks/useUser';
import { resolveAsset } from '../utils/asset';

/**
 * How long the toss plays after a successful sign-in before Home opens: the ball leaves the card's
 * emblem and rises while the view follows it up into the sky, then everything fades to the page.
 * Keep in step with the `signin-toss-*` animations.
 */
const EXIT_TO_HOME_MS = 2300;
/** The class on <html> that fades Home in after the toss, and how long it stays. */
const HOME_ENTRANCE_CLASS = 'signin-entrance';
const HOME_ENTRANCE_MS = 1000;

/** The venue watercolor, in `public/img/`, at two widths (AVIF with a JPG fallback). */
const WATERCOLOR = (width: number, ext: 'avif' | 'jpg') => resolveAsset(`img/signin-watercolor-${width}.${ext}`);
const srcSet = (ext: 'avif' | 'jpg') => `${WATERCOLOR(1200, ext)} 1200w, ${WATERCOLOR(2244, ext)} 2244w`;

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

/** The tossed tennis ball, drawn like the emblem it leaves but at full size. */
function TossedBall({ from }: { from: { x: number; y: number } }) {
  const style = { '--ball-x': `${from.x}px`, '--ball-y': `${from.y}px` } as CSSProperties;
  return (
    <div className="signin__toss" style={style} aria-hidden="true">
      <svg className="signin__ball" viewBox="0 0 32 32" width="48" height="48" focusable="false">
        <circle className="signin__ball-fill" cx="16" cy="16" r="14" />
        <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
          <circle cx="16" cy="16" r="14" />
          <path d="M6.3 5.9 Q13.9 16 6.3 26.1" />
          <path d="M25.7 5.9 Q18.1 16 25.7 26.1" />
        </g>
      </svg>
    </div>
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
  const [matches, setMatches] = useState<GuestName[] | null>(null);
  const [chosen, setChosen] = useState<GuestName | null>(null);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [exiting, setExiting] = useState(false);
  /** Where the card's tennis-ball emblem was when sign-in succeeded: the toss starts there. */
  const [tossFrom, setTossFrom] = useState<{ x: number; y: number } | null>(null);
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
  useEffect(() => {
    if (!exiting) return;
    const reduced = prefersReducedMotion();
    const timer = window.setTimeout(() => {
      if (!reduced) {
        // Home fades in from the color the toss ended on. The class outlives this page on purpose.
        const root = document.documentElement;
        root.classList.add(HOME_ENTRANCE_CLASS);
        window.setTimeout(() => root.classList.remove(HOME_ENTRANCE_CLASS), HOME_ENTRANCE_MS);
      }
      navigate(HOME_PATH, { replace: true });
    }, reduced ? 40 : EXIT_TO_HOME_MS);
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
      // The emblem sits at (60, 21) in the bottom crest's 120 × 44 drawing.
      const crest = frameRef.current?.querySelector('.signin__crest--bottom')?.getBoundingClientRect();
      if (crest && !prefersReducedMotion()) {
        setTossFrom({ x: crest.left + crest.width / 2, y: crest.top + (crest.height * 21) / 44 });
      }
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
    setRevealPassword(false);
    setName('');
    setMatches(null);
    setChosen(null);
    setPassword('');
    setError('');
  }

  function searchAgain() {
    setMatches(null);
    setError('');
  }

  // Always rendered, so an error appearing never changes the card's size.
  const message = (
    <p className="signin__message" role="alert">
      {error}
    </p>
  );

  const painting = (className: string) => (
    <picture className={className} aria-hidden="true">
      <source type="image/avif" srcSet={srcSet('avif')} sizes="100vw" />
      <img src={WATERCOLOR(2244, 'jpg')} srcSet={srcSet('jpg')} sizes="100vw" alt="" />
    </picture>
  );

  return (
    <div ref={rootRef} className={`signin${exiting ? ' signin--exit' : ''}`}>
      {/* A soft, blurred copy fills the screen; the painting itself sits in front, edges feathered. */}
      {painting('signin__backdrop')}
      {painting('signin__painting')}
      <div className="signin__scrim" aria-hidden="true" />

      <div ref={frameRef} className="signin__frame">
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
                    autoFocus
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
      {exiting && tossFrom && <TossedBall from={tossFrom} />}
      {exiting && <div className="signin__veil" aria-hidden="true" />}
    </div>
  );
}

import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { ApiError } from '../api/client';
import { fetchMe, lookupGuests } from '../api/guests';
import { HOME_PATH } from '../config/nav';
import type { GuestName } from '../guests/shared';
import { useUser } from '../hooks/useUser';
import { resolveAsset } from '../utils/asset';

/** How long the fields fade out after a successful sign-in before Home opens beneath the print. */
const EXIT_TO_HOME_MS = 360;

/**
 * Leaves a copy of the page (the print on its plain ground, without the fields) over Home as it
 * opens, fading away to reveal it (see .signin-handoff), so one dissolves into the other with no
 * blank page between. It lives on <body> because this page unmounts as Home mounts, and removes
 * itself.
 */
function handOffPrint(root: HTMLElement) {
  const overlay = document.createElement('div');
  overlay.className = 'signin-handoff';
  overlay.setAttribute('aria-hidden', 'true');
  const copy = root.cloneNode(true) as HTMLElement;
  copy.style.marginTop = `${-window.scrollY}px`;
  // Emptied, so no field is duplicated, but as tall as it was, so the print stays put.
  const form = copy.querySelector<HTMLElement>('.signin__form');
  if (form) {
    form.style.height = `${root.querySelector<HTMLElement>('.signin__form')?.offsetHeight ?? 0}px`;
    form.replaceChildren();
  }
  overlay.append(copy);
  document.body.append(overlay);
  const remove = () => overlay.remove();
  overlay.addEventListener('animationend', remove, { once: true });
  window.setTimeout(remove, 2000);
}

/**
 * Debbie's save the date: the venue in watercolor, with the names lettered into its sky. 970px
 * square, the largest copy we have; a larger original would be sharper on high-density screens.
 */
const SAVE_THE_DATE = (ext: 'avif' | 'jpg') => resolveAsset(`img/save-the-date.${ext}`);

/**
 * Whether to put the cursor in the name field on arrival: only with a mouse or trackpad. On a phone
 * that would open the keyboard over the print before the guest has seen it.
 */
const canAutoFocusOnArrival = () =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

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
  const rootRef = useRef<HTMLElement>(null);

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
      if (!reduced && rootRef.current) handOffPrint(rootRef.current);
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

  // Always rendered, so an error appearing never moves the page.
  const message = (
    <p className="signin__message" role="alert">
      {error}
    </p>
  );

  return (
    <main ref={rootRef} className={`signin${exiting ? ' signin--exit' : ''}`} aria-label="Sign in">
      {/* The lettering in the art is the page's title, so it isn't repeated as text. */}
      <div className="signin__print">
        <h1>
          <picture>
            <source type="image/avif" srcSet={SAVE_THE_DATE('avif')} />
            <img src={SAVE_THE_DATE('jpg')} width={970} height={970} alt="Debbie and Devin are getting married!" />
          </picture>
        </h1>
        {/* Set on the lawn in the lettering of the printed card. */}
        <p className="signin__venue">
          <span>October, 2027</span> <span>Newport, Rhode Island</span>
        </p>
      </div>
      <div className="signin__form">
        {/* A fixed-height area: every step fits in the same space, so the print never moves. */}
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
      </div>
    </main>
  );
}

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { ApiError } from '../api/client';
import { fetchMe, lookupGuests } from '../api/guests';
import { HOME_PATH } from '../config/nav';
import type { GuestName } from '../guests/shared';
import { useUser } from '../hooks/useUser';
import { resolveAsset } from '../utils/asset';

/** How long the page fades out after a successful sign-in before Home opens. */
const EXIT_TO_HOME_MS = 620;
/** How long "Enter" takes to open into the name field. Keep in sync with `.signin__step` in index.css. */
const OPEN_NAME_STEP_MS = 360;

/** The venue watercolor, in `public/img/`, at two widths (AVIF with a JPG fallback). */
const WATERCOLOR = (width: number, ext: 'avif' | 'jpg') => resolveAsset(`img/signin-watercolor-${width}.${ext}`);
const srcSet = (ext: 'avif' | 'jpg') => `${WATERCOLOR(1200, ext)} 1200w, ${WATERCOLOR(2244, ext)} 2244w`;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Sign-in, following wed's landing page: "Enter" opens a name field; the guest types their name
 * (or picks themself if several guests match), then enters the password: the shared guest
 * password, or the admin password for admins. A wrong password clears the field; "Back" starts
 * over. On success the page fades out and Home opens. A guest who is already signed in goes
 * straight to Home.
 */
export default function SignIn() {
  const { user, signIn } = useUser();
  const navigate = useNavigate();
  const [nameStepOpen, setNameStepOpen] = useState(false);
  /** "Enter" is fading out; the name field fades in once it has gone. */
  const [opening, setOpening] = useState(false);
  const [name, setName] = useState('');
  const [matches, setMatches] = useState<GuestName[] | null>(null);
  const [chosen, setChosen] = useState<GuestName | null>(null);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [exiting, setExiting] = useState(false);
  const openTimerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (openTimerRef.current != null) window.clearTimeout(openTimerRef.current);
  }, []);

  useEffect(() => {
    if (!exiting) return;
    const timer = window.setTimeout(
      () => navigate(HOME_PATH, { replace: true }),
      prefersReducedMotion() ? 40 : EXIT_TO_HOME_MS,
    );
    return () => window.clearTimeout(timer);
  }, [exiting, navigate]);

  // A guest who is already signed in skips this page. `exiting` is set in the same update as
  // signIn(), so a fresh sign-in plays its fade instead.
  if (user && !exiting) return <Navigate to={HOME_PATH} replace />;

  const busy = loading || exiting;

  function openNameStep() {
    if (nameStepOpen || opening) return;
    if (prefersReducedMotion()) {
      setNameStepOpen(true);
      return;
    }
    setOpening(true);
    openTimerRef.current = window.setTimeout(() => {
      openTimerRef.current = null;
      setNameStepOpen(true);
    }, OPEN_NAME_STEP_MS / 2);
  }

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
      } else {
        setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  function startOver() {
    setName('');
    setMatches(null);
    setChosen(null);
    setPassword('');
    setError('');
  }

  const errorMessage = error && (
    <p className="signin__error" role="alert">
      {error}
    </p>
  );

  return (
    <div className={`signin${exiting ? ' signin--exit' : ''}`}>
      <picture className="signin__painting" aria-hidden="true">
        <source type="image/avif" srcSet={srcSet('avif')} sizes="100vw" />
        <img src={WATERCOLOR(2244, 'jpg')} srcSet={srcSet('jpg')} sizes="100vw" alt="" />
      </picture>
      <div className="signin__scrim" aria-hidden="true" />

      <main className="signin__card" aria-label="Sign in">
        <p className="signin__flourish">Together with their families</p>
        <h1 className="signin__title">Debbie’s Wedding</h1>
        <p className="signin__venue">
          <span>International Tennis Hall of Fame</span> <span>Newport, Rhode Island</span>
        </p>
        <div className="signin__rule" aria-hidden="true" />

        {!nameStepOpen && (
          <div className={`signin__step${opening ? ' signin__step--leaving' : ''}`}>
            <button type="button" className="signin__enter" onClick={openNameStep}>
              Enter
            </button>
          </div>
        )}

        {nameStepOpen && !chosen && (
          <div className="signin__step" key="name">
            <form className="signin__form" onSubmit={findName} noValidate>
              <label className="signin__label" htmlFor="signin-name">
                Your name, as on your invitation
              </label>
              <div className="signin__row">
                <input
                  id="signin-name"
                  className="signin__input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="First and last name"
                  autoComplete="name"
                  readOnly={busy}
                  autoFocus
                />
                <button type="submit" className="signin__submit" disabled={busy || !name.trim()}>
                  {loading ? 'Searching…' : 'Search'}
                </button>
              </div>
            </form>

            {matches && matches.length > 1 && (
              <div className="signin__choices">
                <p className="signin__prompt">Which one are you?</p>
                <ul>
                  {matches.map((match) => (
                    <li key={match.slug}>
                      <button type="button" className="signin__choice" onClick={() => setChosen(match)}>
                        {match.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {errorMessage}
          </div>
        )}

        {chosen && (
          <div className="signin__step" key="password">
            <p className="signin__guest">{chosen.name}</p>
            <form className="signin__form" onSubmit={checkPassword} noValidate>
              <label className="signin__label" htmlFor="signin-password">
                Password, from your invitation
              </label>
              <input
                id="signin-password"
                className="signin__input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                readOnly={busy}
                autoFocus
              />
              {errorMessage}
              <div className="signin__actions">
                <button type="button" className="signin__back" onClick={startOver} disabled={busy}>
                  Back
                </button>
                <button type="submit" className="signin__submit" disabled={busy}>
                  {loading ? 'Signing in…' : 'Sign in'}
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}

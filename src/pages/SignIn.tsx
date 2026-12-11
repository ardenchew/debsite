import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { ApiError } from '../api/client';
import { fetchMe, lookupGuests } from '../api/guests';
import type { GuestName } from '../guests/shared';
import { useUser } from '../hooks/useUser';
import { cloudinarySrcSet, cloudinaryUrl } from '../utils/cloudinary';

/** Cloudinary public id of the sign-in page's background. */
const BACKGROUND = 'debsite/watercolor_sign_in';

/**
 * Placeholder sign-in: type your name, pick yourself if several guests match, enter the password
 * (the shared guest password, or the admin password for admins). The flow is the real one
 * (POST /guests/lookup, then GET /me as the password check); the look is a stand-in to replace.
 */
export default function SignIn() {
  const { signIn } = useUser();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [matches, setMatches] = useState<GuestName[] | null>(null);
  const [chosen, setChosen] = useState<GuestName | null>(null);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function findName(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const found = await lookupGuests(name);
      setMatches(found);
      setChosen(found.length === 1 ? found[0] : null);
      if (found.length === 0) setError('We couldn’t find that name. Try your full first and last name.');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function checkPassword(e: FormEvent) {
    e.preventDefault();
    if (!chosen) return;
    setError(null);
    setBusy(true);
    try {
      const profile = await fetchMe({ slug: chosen.slug, password });
      signIn(profile, password);
      navigate('/home', { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) setError('That password isn’t right.');
      else setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  function startOver() {
    setMatches(null);
    setChosen(null);
    setPassword('');
    setError(null);
  }

  return (
    <div className="signin">
      <img
        className="signin__background"
        src={cloudinaryUrl(BACKGROUND, { w: 1800, c: 'limit' })}
        srcSet={cloudinarySrcSet(BACKGROUND, [768, 1200, 1800, 2400])}
        sizes="100vw"
        alt=""
      />
      <main className="page signin__card">
        <h1>Debbie’s Wedding</h1>

        {!chosen && (
          <form onSubmit={findName}>
            <label>
              Your name
              <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" autoFocus />
            </label>
            <button type="submit" disabled={busy || !name.trim()}>
              Continue
            </button>
          </form>
        )}

        {!chosen && matches && matches.length > 1 && (
          <section>
            <p>Which one are you?</p>
            <ul>
              {matches.map((match) => (
                <li key={match.slug}>
                  <button type="button" onClick={() => setChosen(match)}>
                    {match.name}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {chosen && (
          <form onSubmit={checkPassword}>
            <p>Welcome, {chosen.name}.</p>
            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                autoFocus
              />
            </label>
            <button type="submit" disabled={busy || !password}>
              Sign in
            </button>
            <button type="button" onClick={startOver}>
              Not you?
            </button>
          </form>
        )}

        {error && <p role="alert">{error}</p>}
      </main>
    </div>
  );
}

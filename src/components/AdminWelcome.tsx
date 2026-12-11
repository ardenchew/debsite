import { useEffect, useState, type FormEvent } from 'react';
import { ApiError } from '../api/client';
import { fetchWelcome, saveWelcome } from '../api/welcome';
import { useUser } from '../hooks/useUser';
import { validateWelcome, WELCOME_LIMITS, type WelcomeLetter } from '../welcome/shared';

const same = (a: WelcomeLetter, b: WelcomeLetter) =>
  a.body.trim() === b.body.trim() && a.closing.trim() === b.closing.trim() && a.signature.trim() === b.signature.trim();

/** The welcome letter under the hero on Home: its text, closing line and signature. */
export function AdminWelcome() {
  const { user, password } = useUser();
  const [saved, setSaved] = useState<WelcomeLetter | null>(null);
  const [draft, setDraft] = useState<WelcomeLetter | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const slug = user?.slug;
  useEffect(() => {
    if (!slug || !password) return;
    let cancelled = false;
    fetchWelcome({ slug, password }).then(
      (letter) => {
        if (cancelled) return;
        setSaved(letter);
        setDraft(letter);
      },
      (err: unknown) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : 'Couldn’t load the welcome letter.');
      },
    );
    return () => {
      cancelled = true;
    };
  }, [slug, password]);

  const edit = (field: keyof WelcomeLetter) => (value: string) => {
    setDraft((d) => (d ? { ...d, [field]: value } : d));
    setMessage(null);
  };

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!slug || !password || !draft) return;
    const checked = validateWelcome(draft);
    if ('error' in checked) {
      setError(checked.error);
      return;
    }
    setError(null);
    setSaving(true);
    try {
      const letter = await saveWelcome({ slug, password }, checked.value);
      setSaved(letter);
      setDraft(letter);
      setMessage('Saved. Guests see the new letter the next time they open the site.');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t save the welcome letter.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="admin admin-welcome" aria-labelledby="admin-welcome">
      <h2 id="admin-welcome">Welcome letter</h2>
      <p className="admin-form__note">
        The note under the photo on Home. Leave a blank line between paragraphs.
      </p>
      {error && (
        <p className="admin-form__error" role="alert">
          {error}
        </p>
      )}
      {draft && saved && (
        <form className="admin-welcome__form" onSubmit={save}>
          <label className="admin-field">
            <span>Letter</span>
            <textarea
              rows={10}
              value={draft.body}
              maxLength={WELCOME_LIMITS.body}
              onChange={(e) => edit('body')(e.target.value)}
            />
          </label>
          <div className="admin-welcome__signoff">
            <label className="admin-field">
              <span>Closing</span>
              <input
                value={draft.closing}
                maxLength={WELCOME_LIMITS.closing}
                placeholder="With love,"
                onChange={(e) => edit('closing')(e.target.value)}
              />
            </label>
            <label className="admin-field">
              <span>Signature</span>
              <input
                value={draft.signature}
                maxLength={WELCOME_LIMITS.signature}
                onChange={(e) => edit('signature')(e.target.value)}
              />
            </label>
          </div>
          <button type="submit" disabled={saving || same(draft, saved)}>
            {saving ? 'Saving…' : 'Save'}
          </button>
          {message && (
            <p className="admin-form__note" role="status">
              {message}
            </p>
          )}
        </form>
      )}
    </section>
  );
}

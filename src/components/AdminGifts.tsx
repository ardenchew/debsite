import { useEffect, useState, type FormEvent } from 'react';
import { ApiError } from '../api/client';
import { fetchGifts, saveGifts } from '../api/gifts';
import { GIFTS_LIMITS, validateGifts, type GiftsInfo } from '../gifts/shared';
import { useUser } from '../hooks/useUser';

const same = (a: GiftsInfo, b: GiftsInfo) =>
  a.note.trim() === b.note.trim() &&
  a.registryUrl.trim() === b.registryUrl.trim() &&
  a.registryLabel.trim() === b.registryLabel.trim();

/** The Gifts section on Home: the couple's note, and the registry button's link and label. */
export function AdminGifts() {
  const { user, password } = useUser();
  const [saved, setSaved] = useState<GiftsInfo | null>(null);
  const [draft, setDraft] = useState<GiftsInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const slug = user?.slug;
  useEffect(() => {
    if (!slug || !password) return;
    let cancelled = false;
    fetchGifts({ slug, password }).then(
      (gifts) => {
        if (cancelled) return;
        setSaved(gifts);
        setDraft(gifts);
      },
      (err: unknown) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : 'Couldn’t load the gifts section.');
      },
    );
    return () => {
      cancelled = true;
    };
  }, [slug, password]);

  const edit = (field: keyof GiftsInfo) => (value: string) => {
    setDraft((d) => (d ? { ...d, [field]: value } : d));
    setMessage(null);
  };

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!slug || !password || !draft) return;
    const checked = validateGifts(draft);
    if ('error' in checked) {
      setError(checked.error);
      return;
    }
    setError(null);
    setSaving(true);
    try {
      const gifts = await saveGifts({ slug, password }, checked.value);
      setSaved(gifts);
      setDraft(gifts);
      setMessage('Saved. Guests see the change the next time they open the site.');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t save the gifts section.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="admin admin-gifts" aria-labelledby="admin-gifts">
      <h2 id="admin-gifts">Gifts</h2>
      <p className="admin-form__note">
        The note and registry button at the end of Home. Leave the link empty to show “Registry coming soon” instead
        of the button.
      </p>
      {error && (
        <p className="admin-form__error" role="alert">
          {error}
        </p>
      )}
      {draft && saved && (
        <form className="admin-welcome__form" onSubmit={save}>
          <label className="admin-field">
            <span>Note</span>
            <textarea
              rows={4}
              value={draft.note}
              maxLength={GIFTS_LIMITS.note}
              onChange={(e) => edit('note')(e.target.value)}
            />
          </label>
          <div className="admin-welcome__signoff">
            <label className="admin-field">
              <span>Registry link</span>
              <input
                type="url"
                inputMode="url"
                value={draft.registryUrl}
                maxLength={GIFTS_LIMITS.registryUrl}
                placeholder="https://"
                onChange={(e) => edit('registryUrl')(e.target.value)}
              />
            </label>
            <label className="admin-field">
              <span>Button label</span>
              <input
                value={draft.registryLabel}
                maxLength={GIFTS_LIMITS.registryLabel}
                placeholder="View our registry"
                onChange={(e) => edit('registryLabel')(e.target.value)}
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

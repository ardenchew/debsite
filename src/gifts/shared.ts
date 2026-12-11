/**
 * The Gifts section's note and registry button, edited on the Admin page and stored in `settings`
 * (`gifts_note`, `gifts_registry_url`, `gifts_registry_label`). Shared by the site and the Worker,
 * so it stays free of browser- and Worker-only APIs.
 */
export interface GiftsInfo {
  /** The couple's note about gifts, as plain text: paragraphs separated by blank lines. */
  note: string;
  /** The registry's address (http or https). Empty hides the button. */
  registryUrl: string;
  /** The button's text. */
  registryLabel: string;
}

export const GIFTS_LIMITS = { note: 1000, registryUrl: 500, registryLabel: 40 } as const;

/**
 * What shows until an admin saves it. PLACEHOLDER COPY: Debbie and Devin will rewrite it on the
 * Admin page.
 */
export const DEFAULT_GIFTS: GiftsInfo = {
  note: 'Having you with us in Newport is the greatest gift we could ask for. For those who have kindly asked, we’ve put together a small registry.',
  registryUrl: '',
  registryLabel: 'View our registry',
};

/** True for an absolute http(s) address with a host. */
export function isRegistryUrl(url: string): boolean {
  if (!/^https?:\/\//i.test(url)) return false;
  try {
    return Boolean(new URL(url).hostname);
  } catch {
    return false;
  }
}

/** Checks edited gift details; returns them trimmed, or an error message. */
export function validateGifts(input: unknown): { value: GiftsInfo } | { error: string } {
  const raw = (input ?? {}) as Partial<Record<keyof GiftsInfo, unknown>>;
  const text = (v: unknown) => (typeof v === 'string' ? v.replace(/\r\n?/g, '\n').trim() : '');
  const value: GiftsInfo = {
    note: text(raw.note),
    registryUrl: text(raw.registryUrl),
    registryLabel: text(raw.registryLabel) || DEFAULT_GIFTS.registryLabel,
  };
  const L = GIFTS_LIMITS;
  if (!value.note) return { error: 'The note can’t be empty.' };
  if (value.note.length > L.note) return { error: `The note must be under ${L.note} characters.` };
  if (value.registryUrl.length > L.registryUrl) return { error: `The registry link must be under ${L.registryUrl} characters.` };
  if (value.registryUrl && !isRegistryUrl(value.registryUrl)) {
    return { error: 'The registry link must be a full web address starting with https:// (or http://).' };
  }
  if (value.registryLabel.length > L.registryLabel) {
    return { error: `The button label must be under ${L.registryLabel} characters.` };
  }
  return { value };
}

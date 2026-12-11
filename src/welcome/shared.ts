/**
 * The welcome letter under the hero, edited on the Admin page and stored in `settings`
 * (`welcome_body`, `welcome_closing`, `welcome_signature`). Shared by the site and the Worker, so it
 * stays free of browser- and Worker-only APIs.
 */
export interface WelcomeLetter {
  /** The letter, as plain text: paragraphs separated by blank lines. */
  body: string;
  /** The line above the signature, such as "With love,". May be empty. */
  closing: string;
  /** The names in script under it. */
  signature: string;
}

export const WELCOME_LIMITS = { body: 4000, closing: 80, signature: 80 } as const;

/**
 * What shows until an admin saves the letter. PLACEHOLDER COPY: written to set the tone; Debbie and
 * Devin will rewrite it in their own words on the Admin page.
 */
export const DEFAULT_WELCOME: WelcomeLetter = {
  body: [
    'We are so glad you are here. Next October, beneath the shingled arches of the old Newport Casino, we will say our vows on the same lawns where the game’s greats have played for well over a century, and there is no one we would rather have courtside than you.',
    'Over the coming months this little site will fill in with everything you need for the weekend: the order of play, where to stay, and a few of our favorite corners of town. Think of it as your program for the match.',
    'Until then, thank you for every long rally of friendship and love that brought us here. We cannot wait to celebrate with you.',
  ].join('\n\n'),
  closing: 'With love,',
  signature: 'Debbie & Devin',
};

/** The letter's paragraphs: split on blank lines, single line breaks kept inside a paragraph. */
export const welcomeParagraphs = (body: string): string[] =>
  body
    .replace(/\r\n?/g, '\n')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

/** Checks an edited letter; returns it trimmed, or an error message. */
export function validateWelcome(input: unknown): { value: WelcomeLetter } | { error: string } {
  const raw = (input ?? {}) as Partial<Record<keyof WelcomeLetter, unknown>>;
  const text = (v: unknown) => (typeof v === 'string' ? v.replace(/\r\n?/g, '\n').trim() : '');
  const value: WelcomeLetter = { body: text(raw.body), closing: text(raw.closing), signature: text(raw.signature) };
  const L = WELCOME_LIMITS;
  if (!value.body) return { error: 'The letter can’t be empty.' };
  if (!value.signature) return { error: 'The signature can’t be empty.' };
  if (value.body.length > L.body) return { error: `The letter must be under ${L.body} characters.` };
  if (value.closing.length > L.closing) return { error: `The closing must be under ${L.closing} characters.` };
  if (value.signature.length > L.signature) return { error: `The signature must be under ${L.signature} characters.` };
  return { value };
}

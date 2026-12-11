/**
 * What common dress codes mean, for the schedule's attire pop-up. An event's attire (entered on
 * the Admin page) is matched against these, ignoring case, spaces and punctuation; one that
 * matches nothing shows just its name.
 */
export const ATTIRE_GUIDE: Record<string, string> = {
  'black tie': 'Tuxedos, and floor-length gowns or elegant formal dresses.',
  'black tie optional':
    'A tuxedo, or a dark suit and tie. A floor-length gown, an elegant cocktail dress or dressy separates.',
  formal: 'A dark suit and tie. A long dress or a dressy cocktail dress.',
  'semi formal': 'A suit, tie optional. A cocktail dress, or a dressy skirt or trousers.',
  cocktail: 'A suit or a sport coat, tie optional. A knee-length or midi dress, or dressy separates.',
  'garden party':
    'Light suits and linen are welcome, as are flowing dresses. The lawns are grass: block heels or flats.',
  'smart casual': 'Trousers or chinos with a collared shirt or sweater. A sundress, a skirt or smart separates.',
  'dressy casual': 'Trousers or chinos with a collared shirt or sweater. A sundress, a skirt or smart separates.',
  casual: 'Whatever is comfortable for a relaxed Newport morning.',
};

/** Shown under every attire: true of the whole weekend. */
export const ATTIRE_NOTE = 'October evenings in Newport turn crisp by the water, so bring a layer.';

/** The guidance for an attire, or undefined if it isn't one of the known dress codes. */
export function attireGuidance(attire: string): string | undefined {
  const key = attire
    .toLowerCase()
    .replace(/[^a-z]+/g, ' ')
    .trim();
  return ATTIRE_GUIDE[key];
}

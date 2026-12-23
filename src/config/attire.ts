/** The wedding day's dress code, in the couple's words (the FAQ says the same: change both). */
const WEDDING_ATTIRE =
  'Tuxedos or dark suits for men, floor length or elegant midi dresses for women. Would love bright colors, patterns, textures, all of the above! Because the ceremony will take place on grass, we recommend block heels or wedges. Please avoid wearing stiletto heels.';

/**
 * What common dress codes mean, for the schedule's attire pop-up. An event's attire (entered on
 * the Admin page) is matched against these, ignoring case, spaces and punctuation; one that
 * matches nothing shows just its name.
 */
export const ATTIRE_GUIDE: Record<string, string> = {
  'all white':
    'All white, with a nod to the classic tennis style. Think summer dresses, pleats, linen, button-downs and fine knits.',
  'black tie': 'Tuxedos, and floor-length gowns or elegant formal dresses.',
  'black tie optional': WEDDING_ATTIRE,
  'garden formal': WEDDING_ATTIRE,
  'garden formal black tie optional': WEDDING_ATTIRE,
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
export const ATTIRE_NOTE = 'October evenings in Newport turn crisp by the water, so bring a light layer.';

/** The guidance for an attire, or undefined if it isn't one of the known dress codes. */
export function attireGuidance(attire: string): string | undefined {
  const key = attire
    .toLowerCase()
    .replace(/[^a-z]+/g, ' ')
    .trim();
  return ATTIRE_GUIDE[key];
}

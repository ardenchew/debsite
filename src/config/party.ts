export interface PartyMember {
  name: string;
  /** Their role, in script under the name: "Maid of Honor", "Groomsman". */
  title: string;
  /** Cloudinary public id of a portrait photo, shown cropped to 4:5. */
  photo: string;
  /** The 4:5 part of the photo to show, in its own pixels. Without it, Cloudinary picks one. */
  crop?: { x: number; y: number; w: number; h: number };
  /**
   * Where the face is in the portrait as shown (after any crop), in percent from its top left. The
   * hover's vignette and zoom centre on it; for a photo of two people, a point between them.
   */
  face: { x: number; y: number };
}

/**
 * The wedding party, in the order shown: three to a row on wide screens, two on tablets and phones.
 * The honor attendants come first, then bridesmaids and groomsmen, each by last name.
 */
export const PARTY: readonly PartyMember[] = [
  {
    name: 'Emily Kwan',
    title: 'Matron of Honor',
    photo: 'debsite/party/emily_kwan',
    crop: { x: 384, y: 250, w: 1152, h: 1440 },
    face: { x: 49, y: 34 },
  },
  {
    name: 'Bernice Kwan',
    title: 'Maid of Honor',
    photo: 'debsite/party/bernice_kwan',
    face: { x: 54, y: 39 },
  },
  {
    name: 'Ben Lewis',
    title: 'Best Man',
    photo: 'debsite/party/ben_lewis',
    face: { x: 48, y: 33 },
  },
  {
    name: 'Abigail Bhandari',
    title: 'Bridesmaid',
    photo: 'debsite/party/abigail_bhandari',
    face: { x: 61, y: 30 },
  },
  {
    name: 'Kelsey O’Leary',
    title: 'Bridesmaid',
    photo: 'debsite/party/kelsey_oleary',
    face: { x: 62, y: 38 },
  },
  {
    name: 'Nina Scheele',
    title: 'Bridesmaid',
    photo: 'debsite/party/nina_scheele',
    face: { x: 61, y: 49 },
  },
  {
    name: 'Katie Yeager',
    title: 'Bridesmaid',
    photo: 'debsite/party/katie_yeager',
    crop: { x: 260, y: 650, w: 1560, h: 1950 },
    face: { x: 47, y: 38 },
  },
  {
    name: 'Matt Ferri',
    title: 'Groomsman',
    photo: 'debsite/party/matt_ferri',
    crop: { x: 529, y: 0, w: 2192, h: 2740 },
    face: { x: 31, y: 26 },
  },
  {
    name: 'Adam Gersowitz',
    title: 'Groomsman',
    photo: 'debsite/party/adam_gersowitz',
    face: { x: 26, y: 30 },
  },
  {
    name: 'Ryan Ghizzoni',
    title: 'Groomsman',
    photo: 'debsite/party/ryan_ghizzoni',
    face: { x: 39, y: 38 },
  },
  {
    name: 'Bram Peterson',
    title: 'Groomsman',
    photo: 'debsite/party/bram_peterson',
    crop: { x: 190, y: 0, w: 936, h: 1170 },
    face: { x: 46, y: 37 },
  },
];

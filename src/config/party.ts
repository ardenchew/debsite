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
    crop: { x: 2131, y: 1114, w: 1339, h: 1674 },
    face: { x: 33, y: 42 },
  },
  {
    name: 'Kelsey O’Leary',
    title: 'Bridesmaid',
    photo: 'debsite/party/kelsey_oleary',
    crop: { x: 252, y: 52, w: 720, h: 900 },
    face: { x: 50, y: 41 },
  },
  {
    name: 'Nina Scheele',
    title: 'Bridesmaid',
    photo: 'debsite/party/nina_scheele',
    crop: { x: 1288, y: 1925, w: 816, h: 1020 },
    face: { x: 74, y: 42 },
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
    crop: { x: 250, y: 0, w: 1360, h: 1700 },
    face: { x: 70, y: 45 },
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
    crop: { x: 90, y: 195, w: 272, h: 340 },
    face: { x: 60, y: 54 },
  },
  {
    name: 'Bram Peterson',
    title: 'Groomsman',
    photo: 'debsite/party/bram_peterson',
    crop: { x: 190, y: 0, w: 936, h: 1170 },
    face: { x: 46, y: 37 },
  },
  {
    name: 'Ryan Schwartz',
    title: 'Groomsman',
    photo: 'debsite/party/ryan_schwartz',
    crop: { x: 0, y: 0, w: 1732, h: 2165 },
    face: { x: 53, y: 50 },
  },
];

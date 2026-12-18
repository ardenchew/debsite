export interface PartyMember {
  name: string;
  /** Their role, in script under the name: "Maid of Honor", "Groomsman". */
  title: string;
  /** Cloudinary public id of a portrait photo, shown cropped to 4:5. */
  photo: string;
}

/**
 * The wedding party, in the order shown: three to a row on wide screens, two on tablets and phones.
 * Placeholders for now: replace each entry as the names, titles and photos come in.
 */
export const PARTY: readonly PartyMember[] = [
  { name: 'Emily Kwan', title: 'title', photo: 'debsite/party/emily' },
  { name: 'Emily Kwan', title: 'title', photo: 'debsite/party/emily' },
  { name: 'Emily Kwan', title: 'title', photo: 'debsite/party/emily' },
  { name: 'Emily Kwan', title: 'title', photo: 'debsite/party/emily' },
  { name: 'Emily Kwan', title: 'title', photo: 'debsite/party/emily' },
  { name: 'Emily Kwan', title: 'title', photo: 'debsite/party/emily' },
  { name: 'Emily Kwan', title: 'title', photo: 'debsite/party/emily' },
  { name: 'Emily Kwan', title: 'title', photo: 'debsite/party/emily' },
  { name: 'Emily Kwan', title: 'title', photo: 'debsite/party/emily' },
  { name: 'Emily Kwan', title: 'title', photo: 'debsite/party/emily' },
];

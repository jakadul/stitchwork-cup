// Player surnames built from syllables, so every squad is new and none is a real footballer.
const HEADS = ['Ash', 'Bram', 'Cor', 'Dun', 'El', 'Fen', 'Gar', 'Hol', 'Ives', 'Jor', 'Kel', 'Lund', 'Mor', 'Nash', 'Orr', 'Pell', 'Quill', 'Rook', 'Sall', 'Tor', 'Vane', 'Wick', 'Yarr', 'Zell', 'Okon', 'Adé', 'Mbe', 'Sato', 'Ruiz', 'Novak'];
const TAILS = ['by', 'well', 'ton', 'ridge', 'ley', 'er', 'mire', 'ford', 'stead', 'win', 'ani', 'ura', 'o', 'ez', 'ek', 'wood', 'more', 'ham'];
const INITIALS = 'ABCDEFGHJKLMNOPRSTVWY';

export function makeSurname(rng) {
  return rng.pick(HEADS) + rng.pick(TAILS);
}

/** "T. Ashby" style display name. */
export function makePlayerName(rng) {
  return `${INITIALS[rng.int(0, INITIALS.length - 1)]}. ${makeSurname(rng)}`;
}

export const SKIN_TONES = ['#f1c9a5', '#e0ac69', '#c68642', '#8d5524', '#5c3a1e', '#f6d7b8', '#a86b3c'];
export const HAIR_TONES = ['#1b1b1b', '#3b2416', '#6b4423', '#c49a5a', '#e3c27a', '#8a2b0e', '#2a2a2a'];

// Regional rivalries across the 16 Stitchwork towns: named derbies boost pre-match crowd roar,
// sharpen commentary flavour, and give fixtures identity on the scoreboard and full-time sheet.

export const RIVALRIES = [
  { clubs: ['kel', 'gul'], name: 'THE SALT COAST DERBY', note: 'Harbour neighbours across Kelp Bay' },
  { clubs: ['brn', 'hal'], name: 'THE MILLSTONE DERBY', note: 'Ironworks versus weavers' },
  { clubs: ['wym', 'osp'], name: 'THE ESTUARY CLASH', note: 'Both banks of the Wyme' },
  { clubs: ['tan', 'cin'], name: 'THE KILN & FORGE DERBY', note: 'Old foundry rivals' },
  { clubs: ['mar', 'sel'], name: 'THE FENLAND DERBY', note: 'Reeds, mist, and low blocks' },
  { clubs: ['fen', 'aln'], name: 'THE LOOMSHIRE DERBY', note: 'Direct pace against pure weave' },
  { clubs: ['pen', 'dov'], name: 'THE CLIFFTOP DERBY', note: 'Wind-swept headland sides' },
  { clubs: ['rok', 'cop'], name: 'THE FOUNDRY DERBY', note: 'High press against brick wall' },
];

/** Returns the rivalry object if two clubs share a derby, else null. */
export function rivalryBetween(clubA, clubB) {
  if (!clubA || !clubB) return null;
  const a = typeof clubA === 'string' ? clubA : clubA.id;
  const b = typeof clubB === 'string' ? clubB : clubB.id;
  for (const r of RIVALRIES) {
    if ((r.clubs[0] === a && r.clubs[1] === b) || (r.clubs[0] === b && r.clubs[1] === a)) return r;
  }
  return null;
}

/** Short derby badge text for headers and match reports. */
export function derbyTag(state) {
  const r = rivalryBetween(state.teams[0].club, state.teams[1].club);
  return r ? r.name : null;
}

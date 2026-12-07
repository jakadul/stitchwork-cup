// Match ratings out of ten: everyone starts on 6. Stitches made and taken, threads snapped, tackles
// and goals lift a rating; threads snapped against you, fouls and cards lower it. Keepers get saves.

export function playerRating(state, p) {
  let r = 6;
  r += Math.min(1.6, (p.stitchesMade ?? 0) * 0.07 + (p.stitchesTaken ?? 0) * 0.04);
  r += (p.goals ?? 0) * 1.1;
  r += (p.snapsMade ?? 0) * 0.18;
  r += (p.tacklesWon ?? 0) * 0.12;
  r += (p.saves ?? 0) * 0.35;
  r -= (p.snappedOn ?? 0) * 0.12;
  r -= (p.fouls ?? 0) * 0.2;
  r -= (p.yellows ?? 0) * 0.3;
  if (p.sentOff) r -= 1.5;
  if (p.isKeeper) r -= (state.teams[1 - p.side].score) * 0.35;
  return Math.max(3, Math.min(10, Math.round(r * 10) / 10));
}

/** Everyone who played for a side (starters, subs who came on, those taken off), rated, best first. */
export function rateSide(state, side) {
  const team = state.teams[side];
  const all = [...team.players, ...(team.subbedOff ?? [])];
  return all.map((p) => ({ p, rating: playerRating(state, p) })).sort((a, b) => b.rating - a.rating);
}

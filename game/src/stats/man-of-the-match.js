// Player of the match: the best rating on either side, with the line that earned it.
import { rateSide } from './player-ratings.js';

export function manOfTheMatch(state) {
  const best = [...rateSide(state, 0), ...rateSide(state, 1)].sort((a, b) => b.rating - a.rating)[0];
  if (!best) return null;
  const p = best.p;
  const why = p.goals
    ? `${p.goals} GOAL${p.goals > 1 ? 'S' : ''}`
    : p.isKeeper
      ? `${p.saves ?? 0} SAVES`
      : (p.snapsMade ?? 0) >= 3
        ? `${p.snapsMade} THREADS SNAPPED`
        : `${(p.stitchesMade ?? 0) + (p.stitchesTaken ?? 0)} STITCHES`;
  return { p, rating: best.rating, why, club: state.teams[p.side].club };
}

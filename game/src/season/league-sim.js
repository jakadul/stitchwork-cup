// Results for league matches the player is not in: goals from each club's strength, and a longest
// thread and stitch count from its style, so the loom points and the tiebreak have something to use.
import { clubById } from '../teams/clubs.js';
import { clubTactic } from '../ai/team-tactics.js';

function poisson(mean, rng) {
  const l = Math.exp(-Math.max(0.1, mean));
  let k = 0;
  let p = 1;
  do {
    k += 1;
    p *= rng.next();
  } while (p > l && k < 9);
  return k - 1;
}

const STYLE_THREAD = { WEAVE: 4.6, DIRECT: 3.2, 'HIGH PRESS': 3.8, 'LOW BLOCK': 3.4 };

export function simulateLeagueMatch(homeId, awayId, rng) {
  const a = clubById(homeId);
  const b = clubById(awayId);
  const hg = poisson(1.35 + (a.rating - b.rating) * 3, rng);
  const ag = poisson(1.05 + (b.rating - a.rating) * 3, rng);
  const thread = (c) => Math.max(1, Math.min(6, Math.round(STYLE_THREAD[clubTactic(c)] + rng.range(-1.6, 1.6))));
  const woven = (c) => Math.round(28 + c.rating * 20 + rng.range(-6, 6));
  return { hg, ag, longest: [thread(a), thread(b)], woven: [woven(a), woven(b)] };
}

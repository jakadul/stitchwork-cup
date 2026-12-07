// The Thread League: eight clubs, everyone plays everyone once, seven rounds, drawn with the circle
// method so each club plays exactly once a round.
import { CLUBS } from '../teams/clubs.js';
import { makeRandom } from '../core/seeded-random.js';

export const LEAGUE_SIZE = 8;

/** Picks the user's club and seven others. */
export function pickLeagueClubs(userClubId, seed) {
  const rng = makeRandom(seed);
  const others = CLUBS.filter((c) => c.id !== userClubId).map((c) => ({ id: c.id, k: rng.next() })).sort((a, b) => a.k - b.k).slice(0, LEAGUE_SIZE - 1).map((o) => o.id);
  return [userClubId, ...others];
}

/** Round-robin fixtures: an array of rounds, each an array of [homeId, awayId]. */
export function roundRobin(ids) {
  const list = ids.slice();
  const rounds = [];
  for (let r = 0; r < list.length - 1; r++) {
    const pairs = [];
    for (let i = 0; i < list.length / 2; i++) {
      const a = list[i];
      const b = list[list.length - 1 - i];
      pairs.push(r % 2 ? [b, a] : [a, b]);
    }
    rounds.push(pairs);
    list.splice(1, 0, list.pop()); // rotate everyone but the first
  }
  return rounds;
}

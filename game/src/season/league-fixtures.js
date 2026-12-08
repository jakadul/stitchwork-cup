// The 3-Division Stitchwork League: 16 clubs per division (48 clubs total), full 30-matchday
// home-and-away round-robin schedule generated cleanly with the circle method.
import { CLUBS, clubById, clubsInDivision } from '../teams/clubs.js';
import { makeRandom } from '../core/seeded-random.js';

export const LEAGUE_SIZE = 16;

/** Returns the 16 club IDs sharing the user club's competitive division (Division 1, 2 or 3). */
export function pickLeagueClubs(userClubId, seed) {
  const club = clubById(userClubId);
  const divClubs = clubsInDivision(club.div ?? 1);
  if (divClubs.length >= LEAGUE_SIZE) {
    const others = divClubs.filter((c) => c.id !== userClubId).map((c) => c.id);
    return [userClubId, ...others.slice(0, LEAGUE_SIZE - 1)];
  }
  const rng = makeRandom(seed);
  const others = CLUBS.filter((c) => c.id !== userClubId).map((c) => ({ id: c.id, k: rng.next() })).sort((a, b) => a.k - b.k).slice(0, LEAGUE_SIZE - 1).map((o) => o.id);
  return [userClubId, ...others];
}

/** Double round-robin fixtures (30 matchdays for 16 clubs): each round is an array of [home, away]. */
export function roundRobin(ids) {
  const list = ids.slice();
  const firstHalf = [];
  for (let r = 0; r < list.length - 1; r++) {
    const pairs = [];
    for (let i = 0; i < list.length / 2; i++) {
      const a = list[i];
      const b = list[list.length - 1 - i];
      pairs.push(r % 2 ? [b, a] : [a, b]);
    }
    firstHalf.push(pairs);
    list.splice(1, 0, list.pop());
  }
  const secondHalf = firstHalf.map((round) => round.map(([h, a]) => [a, h]));
  return [...firstHalf, ...secondHalf];
}

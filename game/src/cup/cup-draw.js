// The Stitchwork Cup: eight clubs drawn into quarter-finals, semi-finals and a final. The player's club
// plays its ties; every other tie is settled by cup-sim from the clubs' strengths.
import { CLUBS } from '../teams/clubs.js';
import { makeRandom } from '../core/seeded-random.js';
import { simulateTie } from './cup-sim.js';

export const ROUND_NAMES = ['QUARTER-FINAL', 'SEMI-FINAL', 'FINAL'];

export function drawCup(userClubId, seed) {
  const rng = makeRandom(seed);
  const others = CLUBS.filter((c) => c.id !== userClubId).map((c) => ({ c, k: rng.next() })).sort((a, b) => a.k - b.k).slice(0, 7).map((o) => o.c.id);
  const slot = rng.int(0, 7);
  const field = others.slice();
  field.splice(slot, 0, userClubId);
  return { seed, user: userClubId, rounds: [field.map((id) => ({ id }))], results: [], round: 0, out: false, champion: null };
}

/** The user's opponent in the current round, or null if the user is out. */
export function userOpponent(cup) {
  const line = cup.rounds[cup.round];
  const i = line.findIndex((e) => e.id === cup.user);
  if (i < 0) return null;
  return line[i ^ 1].id;
}

/** Records the user's tie, settles the rest of the round, and draws up the next one. */
export function advanceCup(cup, userGoals, oppGoals, userLongest = 0, oppLongest = 0) {
  const rng = makeRandom(cup.seed * 13 + cup.round * 7 + 1);
  const line = cup.rounds[cup.round];
  const next = [];
  const results = [];
  for (let i = 0; i < line.length; i += 2) {
    const a = line[i].id;
    const b = line[i + 1].id;
    let ga;
    let gb;
    if (a === cup.user || b === cup.user) {
      const userIsA = a === cup.user;
      ga = userIsA ? userGoals : oppGoals;
      gb = userIsA ? oppGoals : userGoals;
      if (ga === gb) {
        // Level after 90: decided by the longest thread woven in the tie (sudden thread).
        const userThrough = userLongest >= oppLongest;
        if (userIsA === userThrough) ga += 0.5;
        else gb += 0.5;
      }
    } else ({ ga, gb } = simulateTie(a, b, rng));
    results.push({ a, b, ga: Math.floor(ga), gb: Math.floor(gb), winner: ga > gb ? a : b });
    next.push({ id: ga > gb ? a : b });
  }
  cup.results[cup.round] = results;
  cup.out = !next.some((e) => e.id === cup.user);
  if (next.length === 1) cup.champion = next[0].id;
  else cup.rounds.push(next);
  cup.round += 1;
  return cup;
}

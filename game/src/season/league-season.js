// A season of the Thread League: the clubs, the fixtures, the table and which round is next. The
// player's match is played on the pitch; the rest of the round is simulated when it ends.
import { pickLeagueClubs, roundRobin } from './league-fixtures.js';
import { createTable, recordResult, standings } from './league-table.js';
import { simulateLeagueMatch } from './league-sim.js';
import { makeRandom } from '../core/seeded-random.js';
import { fileSimScorers } from './golden-boot.js';

export function startSeason(userClubId, seed) {
  const ids = pickLeagueClubs(userClubId, seed);
  return { seed, user: userClubId, ids, rounds: roundRobin(ids), table: createTable(ids), round: 0, results: [], done: false };
}

/** The user's fixture this round: { home, away, userHome }. */
export function userFixture(season) {
  const pairs = season.rounds[season.round];
  if (!pairs) return null;
  const pair = pairs.find(([h, a]) => h === season.user || a === season.user);
  return { home: pair[0], away: pair[1], userHome: pair[0] === season.user };
}

/** Files the user's result (in home/away order) and simulates the rest of the round. */
export function playRound(season, hg, ag, longest, woven) {
  const rng = makeRandom(season.seed * 17 + season.round * 3 + 5);
  const results = [];
  for (const [h, a] of season.rounds[season.round]) {
    let r;
    if (h === season.user || a === season.user) r = { hg, ag, longest, woven };
    else {
      r = simulateLeagueMatch(h, a, rng);
      fileSimScorers(season, h, r.hg, rng);
      fileSimScorers(season, a, r.ag, rng);
    }
    recordResult(season.table, h, a, r.hg, r.ag, r.longest, r.woven);
    results.push({ h, a, ...r });
  }
  season.results[season.round] = results;
  season.round += 1;
  season.done = season.round >= season.rounds.length;
  return results;
}

/** The user's place in the table (1-based). */
export function userPlace(season) {
  return standings(season.table).findIndex((r) => r.id === season.user) + 1;
}

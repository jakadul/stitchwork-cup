// Screenshot states for the league: a season is opened and its first rounds are really played, computer
// against computer on the game's own pitch code, then filed exactly as the user's matches are (cards,
// knocks, goals, form, a press answer), so the table, the squad news and the Golden Boot are earned.
import { createMatchState } from '../match/match-state.js';
import { stepMatch, startSecondHalf } from '../match/match-step.js';
import { lineUpForKickoff } from '../pitch/restart-rules.js';
import { clubById } from '../teams/clubs.js';
import { stadiumById, weatherById } from '../stadiums/stadium-list.js';
import { startSeason, userFixture, playRound } from '../season/league-season.js';
import { prepareLeagueMatch, fileLeagueMatch, givePressAnswer } from './league-matchday.js';

const STEP = 1 / 30;
const GROUNDS = ['loom', 'kiln', 'saltyard', 'loom', 'kiln'];

function playToFullTime(state) {
  for (let i = 0; i < 400 * 30 && state.phase !== 'fulltime'; i++) {
    stepMatch(state, STEP, null, []);
    if (state.phase === 'halftime') startSecondHalf(state);
  }
}

/** Plays `rounds` league rounds for `user`; returns the season and the last match and press question. */
export function stageSeason(user, seed, rounds, onMatch = null) {
  const season = startSeason(user, seed);
  let last = null;
  let press = null;
  for (let r = 0; r < rounds; r++) {
    const fx = userFixture(season);
    const opp = fx.userHome ? fx.away : fx.home;
    const m = createMatchState({ home: clubById(user), away: clubById(opp), stadium: stadiumById(GROUNDS[r % GROUNDS.length]), weather: weatherById('clear'), seed: seed * 7 + r, halfRealSeconds: 150, humanSide: -1 });
    lineUpForKickoff(m, 0);
    m.league = fx;
    prepareLeagueMatch(m, season);
    playToFullTime(m);
    if (onMatch) onMatch(m);
    press = fileLeagueMatch(season, m);
    const [u, o] = m.teams;
    const [lu, lo] = m.ledger;
    if (fx.userHome) playRound(season, u.score, o.score, [lu.longest, lo.longest], [lu.stitches, lo.stitches]);
    else playRound(season, o.score, u.score, [lo.longest, lu.longest], [lo.stitches, lu.stitches]);
    if (r < rounds - 1) givePressAnswer(season, press, r % 2);
    last = m;
  }
  return { season, match: last, press };
}

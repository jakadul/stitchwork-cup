// Builds a match from the title menu's choices (or a cup or league fixture's clubs), and picks the
// camera shot the match wants this tick.
import { createMatchState } from '../match/match-state.js';
import { lineUpForKickoff } from '../pitch/restart-rules.js';
import { HALF_LENGTHS } from '../screens/title-screen.js';
import { CLUBS } from '../teams/clubs.js';
import { STADIUMS, WEATHERS } from '../stadiums/stadium-list.js';

export function newMatch(app, { attract = false, cupRound = null, home = null, away = null } = {}) {
  const m = app.menu;
  const state = createMatchState({
    home: home ?? CLUBS[m.home],
    away: away ?? CLUBS[m.away],
    stadium: STADIUMS[m.ground],
    weather: WEATHERS[m.weather],
    seed: (Date.now() % 100000) + 1,
    halfRealSeconds: HALF_LENGTHS[m.length] * 60,
    humanSide: attract ? -1 : 0,
    cupRound,
    level: m.level ?? 1,
  });
  lineUpForKickoff(state, 0);
  return state;
}

/** The wide line-up before the first whistle, close on a goal and its replay, else the active camera mode. */
export function cameraShotFor(m) {
  if (m.replay && !m.replay.done) return 'close';
  if (m.phase === 'goal') return 'close';
  if (m.phase === 'kickoff' && m.half === 1 && m.goals.length === 0) return 'intro';
  return null;
}

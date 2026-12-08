// Scenario mode (key X on the title): thirty-two late-game situations played one after another. Each
// starts a real match at its minute and scoreline, on its ground and in its weather, with the user's
// side under the scenario's doctrine; the goals already scored are on the board with their scorers,
// and the full-time screen says whether the objective was met. ENTER at full time loads the next one.
import { MATCH_SCENARIOS, applyScenario, scenarioConfig } from '../training/match-scenarios.js';
import { createMatchState } from '../match/match-state.js';
import { lineUpForKickoff } from '../pitch/restart-rules.js';
import { startSecondHalf } from '../match/second-half.js';
import { ledgerGoal } from '../thread/thread-ledger.js';
import { HALF_LENGTHS } from '../screens/title-screen.js';
import { unlockAudio } from '../audio/match-sounds.js';

/** Starts the next scenario (or the one `step` places away) as the live match. */
export function openScenario(app, step = 1) {
  unlockAudio();
  const n = MATCH_SCENARIOS.length;
  app.scenarioIdx = (((app.scenarioIdx ?? -1) + step) % n + n) % n;
  app.match = scenarioMatch(MATCH_SCENARIOS[app.scenarioIdx], {
    seed: (Date.now() % 100000) + 1,
    halfRealSeconds: HALF_LENGTHS[app.menu.length] * 60,
    level: app.menu.level ?? 1,
  });
  app.training = null;
  app.screen = 'match';
}

/** A match state set up at the scenario's minute and scoreline. */
export function scenarioMatch(scenario, { seed = 7, halfRealSeconds = 150, level = 1 } = {}) {
  const m = createMatchState({ ...scenarioConfig(scenario), seed, halfRealSeconds, humanSide: 0, level });
  if (scenario.startMin >= 45) startSecondHalf(m);
  else lineUpForKickoff(m, 0);
  applyScenario(m, scenario);
  boardEarlierGoals(m, scenario);
  m.scenarioT = m.t;
  return m;
}

/** Puts the goals of the starting scoreline on the board, spread over the minutes already played. */
function boardEarlierGoals(m, scenario) {
  const order = [];
  for (let side = 0; side < 2; side++) for (let i = 0; i < scenario.score[side]; i++) order.push(side);
  const tally = [0, 0];
  order.forEach((side, i) => {
    const minute = Math.max(3, Math.round(((i + 1) * (scenario.startMin - 4)) / (order.length + 1)));
    const shooters = m.teams[side].players.filter((p) => !p.isKeeper);
    const scorer = shooters[(minute * 7 + i * 3) % shooters.length].name;
    tally[side] += 1;
    m.goals.push({ side, minute, scorer, stitches: 0, riseM: 0, speedKmh: 0, moveName: null, score: [...tally], earlier: true });
    ledgerGoal(m.ledger, side, 0, minute, scorer, {});
  });
}

// One fixed tick of the match (1/60 s), in order: thinking, running, tackles, the ball (carried or
// loose), everything watching the match, then the clock. Each stage lives in its own module.
import { thinkSide } from '../ai/side-brain.js';
import { updateSelection, humanTick } from '../control/human-control.js';
import { considerSubs } from '../breath/tired-substitution.js';
import { moraleRefill } from '../teams/morale-swing.js';
import { PITCH } from '../pitch/pitch-geometry.js';
import { tickClock } from './match-clock.js';
import { matchFraction, pushTicker, playSound } from './match-state.js';
import { movePlayer } from './player-motion.js';
import { aiTackles } from './ai-tackle-step.js';
import { stepGoalPhase } from './goal-phase.js';
import { stepCarriedBall } from './carried-ball.js';
import { stepLooseBall } from './loose-ball.js';
import { stepAmbience } from './match-ambience.js';
import { sampleShotTelemetry } from '../ball/shot-telemetry.js';
import { analyzePressTrap } from '../press/press-trap.js';
export { startSecondHalf } from './second-half.js';

/** The first kick-off waits while the camera shows both sides lined up. */
export const INTRO_SECONDS = 4;

/** Advances the match by dt; `input` and `actions` come from the player. */
export function stepMatch(state, dt, input, actions) {
  if (state.paused || state.phase === 'halftime' || state.phase === 'fulltime') return;
  state.t += dt;
  state.phaseTime += dt;
  const frac = matchFraction(state);
  if (state.phase === 'goal') return stepGoalPhase(state, dt, actions ?? [], frac);
  const lineUpTime = state.half === 1 && state.goals.length === 0 ? INTRO_SECONDS : 1.1;
  if (state.phase === 'kickoff' && state.phaseTime > lineUpTime) {
    state.phase = 'dead';
    state.phaseTime = 0;
    playSound(state, 'whistle', 1);
  }
  const humanActions = state.phase === 'kickoff' ? [] : actions.filter((a) => a !== 'switch');
  if (state.humanSide >= 0) updateSelection(state, actions.includes('switch'));
  const human = state.humanSide >= 0 ? state.selected : null;
  const t0 = thinkSide(state, 0, human, dt);
  const t1 = thinkSide(state, 1, human, dt);
  if (human) humanTick(state, input, humanActions);
  // A restart taker the player controls kicks on his own if left too long.
  if (state.restart && state.restart.taker === human && state.phaseTime > 6 && state.phase === 'dead') {
    human.think = 0;
    thinkSide(state, human.side, null, dt);
  }
  const refill = [moraleRefill(state.teams[0]), moraleRefill(state.teams[1])];
  for (const p of state.players) movePlayer(p, dt, frac, p === human, refill[p.side]);
  if (state.phase === 'dead' && state.phaseTime < dt * 1.5) {
    considerSubs(state, 0);
    considerSubs(state, 1);
  }
  if (state.phase === 'play') {
    aiTackles(state, t0.presser, dt);
    aiTackles(state, t1.presser, dt);
  }
  const ball = state.ball;
  for (const p of state.players) {
    if (ball.owner === p) continue;
    p.hasBall = false;
  }
  if (ball.owner) stepCarriedBall(state, dt);
  else if (stepLooseBall(state, dt)) return;
  sampleShotTelemetry(state);
  state.pressInfo = analyzePressTrap(state);
  stepAmbience(state, dt);
  const whistle = tickClock(state, dt);
  if (whistle) {
    state.phase = whistle;
    state.phaseTime = 0;
    pushTicker(state, whistle === 'halftime' ? 'HALF TIME' : 'FULL TIME');
  }
}

export { PITCH };

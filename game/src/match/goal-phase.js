// The pause after a goal: the celebration runs, then the replay, then both sides line up for the
// kick-off and the captain of the side that conceded rallies them.
import { movePlayer } from './player-motion.js';
import { lineUpForKickoff } from '../pitch/restart-rules.js';
import { startReplay, stepReplay, skipReplay, REPLAY_SECONDS, REPLAY_SPEED } from '../replay/goal-replay.js';
import { endCelebration } from '../celebrate/goal-celebration.js';
import { captainRally } from '../teams/captain-armband.js';
import { updateCrowd } from '../crowd/crowd-roar.js';
import { updateChant } from '../crowd/crowd-chant.js';
import { updateCommentary } from '../commentary/commentator.js';
import { stepGoalConfetti } from '../celebrate/goal-confetti.js';

/** One tick of the goal phase. */
export function stepGoalPhase(state, dt, actions, frac) {
  for (const p of state.players) movePlayer(p, dt, frac, false);
  if (state.phaseTime > 2.4 && !state.replay) startReplay(state);
  if (state.replay && (actions ?? []).includes('confirm')) skipReplay(state);
  const replayOver = state.replay ? stepReplay(state, dt) : state.phaseTime > 2.4;
  if (replayOver || state.phaseTime > 2.6 + REPLAY_SECONDS / REPLAY_SPEED) {
    state.replay = null;
    state.tape = null;
    endCelebration(state);
    lineUpForKickoff(state, state.kickoffSide);
    if (state.rallyDue != null) captainRally(state, state.rallyDue);
    state.rallyDue = null;
    state.phase = 'kickoff';
    state.phaseTime = 0;
    state.banner = null;
  }
  updateCrowd(state, dt);
  stepGoalConfetti(state, dt);
  updateChant(state, dt);
  updateCommentary(state);
}

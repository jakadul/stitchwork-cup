// The back line: when the other side has the ball, the defenders hold one line across the pitch,
// set from where the ball is and the side's instructions. When the ball is played backwards the line
// steps up together, which catches forwards offside.
import { attackDir, attackGoalX } from '../pitch/pitch-geometry.js';
import { progressOf } from './formation-slide.js';
import { tacticFor } from './team-tactics.js';

/** The line's depth (0 own goal .. 1 their goal) for a defending side. */
export function lineDepth(state, side) {
  const ball = state.ball;
  const ballU = progressOf(ball, side, state.half);
  let u = Math.max(0.08, Math.min(0.5, ballU - 0.24)) + tacticFor(state, side).lineShift;
  const dir = attackDir(side, state.half);
  // The ball going back toward the other side's goal: step up.
  if (ball.vx * dir > 3) u += 0.06;
  return Math.max(0.06, Math.min(0.55, u));
}

/** A defender's spot on the line: his own width, the shared depth. */
export function lineSpot(p, state, zone) {
  const u = lineDepth(state, p.side);
  const ownGoal = attackGoalX(1 - p.side, state.half);
  const dir = ownGoal === 0 ? 1 : -1;
  return { x: ownGoal + dir * u * 105, y: zone.y };
}

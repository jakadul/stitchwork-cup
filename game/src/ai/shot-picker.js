// When to shoot: close in with a clear look, or from further out once the thread has loaded the shot.
// A computer side, like the player, learns that an unloaded shot from 25 m is a gift to the keeper.
import { distanceToGoal, goalMouthAngle, attackGoalX, PITCH } from '../pitch/pitch-geometry.js';
import { stitchesFor } from '../thread/pass-thread-loom.js';
import { tacticFor } from './team-tactics.js';

export function wantsToShoot(state, carrier) {
  const d = distanceToGoal(carrier, carrier.side, state.half);
  const angle = goalMouthAngle(carrier, carrier.side, state.half);
  // A patient side waits for one more stitch; a direct one shoots a stitch sooner.
  const s = stitchesFor(state.thread, carrier.side) - tacticFor(state, carrier.side).shotStitches;
  if (d < 14 && angle > 0.32) return true;
  if (d < 21 && angle > 0.26 && s >= 2) return true;
  if (d < 27 && angle > 0.2 && s >= 4) return true;
  return d < 31 && s >= 6 && angle > 0.18;
}

/** Picks a corner to aim at: the side of the goal further from the keeper. */
export function pickShotAim(state, carrier) {
  const gx = attackGoalX(carrier.side, state.half);
  const keeper = state.teams[1 - carrier.side].players[0];
  const low = PITCH.centreSpot.y - 2.9;
  const high = PITCH.centreSpot.y + 2.9;
  const y = Math.abs(keeper.y - low) > Math.abs(keeper.y - high) ? low : high;
  return { x: gx, y };
}

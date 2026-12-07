// Pressing triggers: moments when a carrier is easy to rob, and a pressing side goes for him at full
// sprint with a second man: his back to goal, the ball on the touchline, a heavy first touch from a
// lofted ball, or empty legs.
import { attackDir, PITCH } from '../pitch/pitch-geometry.js';

/** Names the trigger a carrier is showing, or null. */
export function pressTrigger(state, carrier) {
  const dir = attackDir(carrier.side, state.half);
  if (Math.cos(carrier.facing) * dir < -0.4) return 'BACK TO GOAL';
  if (carrier.y < 4 || carrier.y > PITCH.width - 4) return 'TOUCHLINE';
  const kick = state.ball.lastKick;
  if (kick && kick.lofted && state.t - (carrier.gotBallAt ?? 0) < 0.8) return 'HEAVY TOUCH';
  if (carrier.breath < 0.2) return 'EMPTY LEGS';
  return null;
}

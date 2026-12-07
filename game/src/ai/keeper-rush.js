// The keeper rushes out: when an attacker is clean through (inside 22 m, nobody between him and goal)
// the keeper leaves his line to narrow the angle, up to the edge of his box. It saves the low drive and
// opens the chip: a striker who sees him coming can lift it over (ball/chip-shot.js).
import { attackGoalX, PITCH } from '../pitch/pitch-geometry.js';

const RUSH_FROM = 22;

function cleanThrough(state, carrier, gx) {
  const defenders = state.teams[1 - carrier.side].players;
  for (const d of defenders) {
    if (d.isKeeper || d.sentOff) continue;
    const between = Math.abs(d.x - gx) < Math.abs(carrier.x - gx) && Math.abs(d.y - carrier.y) < 5;
    if (between) return false;
  }
  return true;
}

/** The spot a keeper rushes to, or null when nobody is through. */
export function rushSpot(keeper, state) {
  const owner = state.ball.owner;
  if (!owner || owner.side === keeper.side || state.restart) return null;
  const gx = attackGoalX(owner.side, state.half);
  const d = Math.hypot(owner.x - gx, owner.y - PITCH.centreSpot.y);
  if (d > RUSH_FROM || !cleanThrough(state, owner, gx)) return null;
  // Meet him a little over half way, never beyond the 16 m line.
  const k = Math.min(0.6, (PITCH.boxDepth - 1) / d);
  keeper.rushing = true;
  return { x: gx + (owner.x - gx) * k, y: PITCH.centreSpot.y + (owner.y - PITCH.centreSpot.y) * k, dive: false, sprint: true };
}

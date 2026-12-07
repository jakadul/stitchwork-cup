// Defending without the ball: each defender picks up the most dangerous opponent near his zone and
// stands goal-side of him, between the man and his own goal.
import { attackGoalX, PITCH } from '../pitch/pitch-geometry.js';

/** Returns a marking spot for `p`, or null if no opponent is near his zone. */
export function markingSpot(p, zoneSpot, state) {
  const opponents = state.teams[1 - p.side].players;
  const ownGoalX = attackGoalX(1 - p.side, state.half);
  let target = null;
  let best = Infinity;
  for (const o of opponents) {
    if (o.isKeeper || o === state.ball.owner) continue;
    const dz = Math.hypot(o.x - zoneSpot.x, o.y - zoneSpot.y);
    if (dz > 11) continue;
    const danger = dz + Math.abs(o.x - ownGoalX) * 0.15;
    if (danger < best) {
      best = danger;
      target = o;
    }
  }
  if (!target) return null;
  const gx = ownGoalX;
  const gy = PITCH.centreSpot.y;
  const dx = gx - target.x;
  const dy = gy - target.y;
  const d = Math.hypot(dx, dy) || 1;
  return { x: target.x + (dx / d) * 1.8, y: target.y + (dy / d) * 1.8, man: target };
}

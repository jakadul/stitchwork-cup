// The wall: for a free kick within shooting range, the defending side lines three or four men up 9.15 m
// from the ball, across the line to the middle of the goal. They hold their places until it is taken.
import { attackGoalX, PITCH } from '../pitch/pitch-geometry.js';

export const WALL_DISTANCE = 9.15;

/** True when a free kick at `spot` is close enough to shoot. */
export function inShootingRange(spot, side, half) {
  const gx = attackGoalX(side, half);
  return Math.hypot(gx - spot.x, PITCH.centreSpot.y - spot.y) < 30;
}

/** Builds the wall for a free kick; marks the men with p.wallSpot and returns them. */
export function buildWall(state, restart) {
  if (!inShootingRange(restart.spot, restart.side, state.half)) return [];
  const gx = attackGoalX(restart.side, state.half);
  const dx = gx - restart.spot.x;
  const dy = PITCH.centreSpot.y - restart.spot.y;
  const l = Math.hypot(dx, dy) || 1;
  const ux = dx / l;
  const uy = dy / l;
  const cx = restart.spot.x + ux * WALL_DISTANCE;
  const cy = restart.spot.y + uy * WALL_DISTANCE;
  const size = l < 22 ? 4 : 3;
  const men = state.teams[1 - restart.side].players
    .filter((p) => !p.isKeeper && !p.sentOff)
    .sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy))
    .slice(0, size);
  men.forEach((p, i) => {
    const off = (i - (size - 1) / 2) * 0.75;
    p.wallSpot = { x: cx - uy * off, y: cy + ux * off };
    p.x = p.wallSpot.x;
    p.y = p.wallSpot.y;
    p.vx = p.vy = 0;
  });
  return men;
}

/** Breaks the wall up once the kick is taken. */
export function breakWall(state) {
  for (const p of state.players) p.wallSpot = null;
}

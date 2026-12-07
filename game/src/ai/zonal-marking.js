// Zonal marking at corners: the defending side does not chase runners, it holds six spots across the
// six-yard box and the penalty spot and attacks the ball from there. The two defenders closest to
// the taker stay outside the box for the short corner.
import { attackGoalX, PITCH } from '../pitch/pitch-geometry.js';

const ZONES = [
  [3, -4], [3, 0], [3, 4],
  [7, -5.5], [7, 0], [7, 5.5],
  [11, -2.5], [11, 2.5],
];

/** The zone a defending player holds while the other side takes a corner, or null for those not in it. */
export function zonalSpot(p, state) {
  const r = state.restart;
  if (!r || r.kind !== 'CORNER' || r.side === p.side || p.isKeeper || p.sentOff) return null;
  const gx = attackGoalX(r.side, state.half);
  const dir = gx === PITCH.length ? -1 : 1;
  const team = state.teams[p.side].players.filter((q) => !q.isKeeper && !q.sentOff);
  // Nearest two to the flag guard the short corner.
  const byFlag = team.slice().sort((a, b) => Math.hypot(a.x - r.spot.x, a.y - r.spot.y) - Math.hypot(b.x - r.spot.x, b.y - r.spot.y));
  const shortGuard = byFlag.indexOf(p);
  if (shortGuard >= 0 && shortGuard < 2 && p.role !== 'DF') {
    return { x: r.spot.x + dir * 9, y: r.spot.y + (r.spot.y < PITCH.centreSpot.y ? 8 : -8) + shortGuard * 3 };
  }
  const zoned = byFlag.filter((q) => !(byFlag.indexOf(q) < 2 && q.role !== 'DF'));
  const i = zoned.indexOf(p);
  if (i < 0 || i >= ZONES.length) return null;
  const [depth, lane] = ZONES[i];
  return { x: gx + dir * depth, y: PITCH.centreSpot.y + lane };
}

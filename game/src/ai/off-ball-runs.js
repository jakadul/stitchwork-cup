// Support play without the ball: attackers drift away from the nearest marker into a pocket of room,
// and one forward at a time makes a timed run in behind, so the carrier always has a lane to thread.
import { attackDir, PITCH } from '../pitch/pitch-geometry.js';

/** Nudges a shape spot toward space and, on the player's run cycle, beyond the last defender. */
export function supportSpot(p, spot, state) {
  const opponents = state.teams[1 - p.side].players;
  let nx = 0;
  let ny = 0;
  for (const o of opponents) {
    const dx = spot.x - o.x;
    const dy = spot.y - o.y;
    const d = Math.hypot(dx, dy);
    if (d < 7 && d > 0.01) {
      nx += (dx / d) * (7 - d) * 0.45;
      ny += (dy / d) * (7 - d) * 0.45;
    }
  }
  const out = { x: spot.x + nx, y: spot.y + ny };
  if (p.role === 'FW' || p.role === 'MF') {
    const phase = Math.sin(state.t * 0.7 + p.run);
    if (phase > 0.55) out.x += attackDir(p.side, state.half) * (p.role === 'FW' ? 9 : 5) * (phase - 0.55) * 2.2;
  }
  out.x = Math.max(1, Math.min(PITCH.length - 1, out.x));
  out.y = Math.max(1, Math.min(PITCH.width - 1, out.y));
  return out;
}

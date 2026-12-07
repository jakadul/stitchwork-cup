// Runs in behind: while a teammate carries the ball in midfield, one forward at a time times a run
// past the last defender, starting from just onside. The carrier's pass picker rates that runner
// higher, so a well-timed run adds a long stitch; a late pass is flagged offside.
import { attackDir, PITCH } from '../pitch/pitch-geometry.js';
import { offsideLineX, onsideRoom } from '../rules/offside-flag.js';
import { progressOf } from './formation-slide.js';

/** Picks (or keeps) the side's runner while `carrier` has the ball. */
export function pickRunner(state, carrier) {
  const runners = state.runners ?? (state.runners = [null, null]);
  const side = carrier.side;
  const cu = progressOf(carrier, side, state.half);
  if (cu < 0.3 || cu > 0.78) {
    runners[side] = null;
    return null;
  }
  const current = runners[side];
  if (current && !current.sentOff && current !== carrier && state.t - current.runFrom < 3.5) return current;
  let best = null;
  let bestRoom = 0.5;
  for (const p of state.teams[side].players) {
    if (p.role !== 'FW' || p === carrier || p.sentOff) continue;
    const room = onsideRoom(state, p);
    if (room > bestRoom - 2 && room < 6) {
      best = p;
      bestRoom = room;
    }
  }
  if (best) best.runFrom = state.t;
  runners[side] = best;
  return best;
}

/** Where the runner is heading: a few metres beyond the line, in his own lane. */
export function runInBehindSpot(p, state) {
  const dir = attackDir(p.side, state.half);
  const line = offsideLineX(state, p.side);
  const into = state.t - p.runFrom < 0.9 ? -1.2 : 7;
  return { x: Math.max(2, Math.min(PITCH.length - 2, line + dir * into)), y: p.y + (PITCH.centreSpot.y - p.y) * 0.15 };
}

export function isRunner(state, p) {
  return !!state.runners && state.runners[p.side] === p;
}

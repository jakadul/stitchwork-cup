// Expected goals, with the thread in it. Every shot gets the chance an average finisher scores from that
// spot (distance and how much of the goal mouth he can see). THREAD xG then multiplies it by the load the
// stitches put on the shot (x1.2 per stitch up to x2.2), so the report shows what the weave added.
import { shotsOf } from './shot-map.js';
import { shotLoad } from '../thread/stitch-shot-charge.js';

const GOAL = { x: 105, y: 34, half: 3.66 };

/** Plain xG for a shot struck from (x, y), attacking the goal at x = 105. */
export function spotXg(x, y) {
  const dx = Math.max(0.5, GOAL.x - x);
  const d = Math.hypot(dx, y - GOAL.y);
  const a1 = Math.atan2(y - (GOAL.y - GOAL.half), dx);
  const a2 = Math.atan2(y - (GOAL.y + GOAL.half), dx);
  const view = Math.abs(a1 - a2);
  const raw = 1 / (1 + Math.exp(-(-1.1 + 1.9 * view - 0.085 * d)));
  return Math.max(0.01, Math.min(0.85, raw));
}

/** xG once the load is counted: the plain chance times the shot multiplier the thread bought. */
export function threadXg(x, y, stitches) {
  return Math.min(0.9, spotXg(x, y) * shotLoad(stitches).mult);
}

/** One side's totals: plain xG, thread xG and the share the stitches added. */
export function sideXg(state, side) {
  let plain = 0;
  let thread = 0;
  const shots = shotsOf(state, side);
  for (const s of shots) {
    plain += spotXg(s.x, s.y);
    thread += threadXg(s.x, s.y, s.stitches);
  }
  return { plain, thread, added: thread - plain, shots: shots.length };
}

// How open a pass lane is: an opponent standing near the line between passer and receiver casts a
// "shadow" on it. The computer weighs lanes by their shadow; the human sees the shaded lane in red.
import { segmentDistance } from '../core/vec.js';

/** 0 = clean lane, 1 = an opponent stands right on it. */
export function laneShadow(from, to, opponents) {
  let shadow = 0;
  for (const o of opponents) {
    const { d, t } = segmentDistance(o, from, to);
    if (t < 0.05) continue;
    const reach = 1.2 + 2.2 * t; // a longer ball gives a defender more time to step across
    if (d < reach) shadow = Math.max(shadow, 1 - d / reach);
  }
  return shadow;
}

/** Distance from a player to the nearest opponent: how much room he has to receive. */
export function roomAround(p, opponents) {
  let best = 99;
  for (const o of opponents) best = Math.min(best, Math.hypot(o.x - p.x, o.y - p.y));
  return best;
}

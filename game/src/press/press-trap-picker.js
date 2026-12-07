// How a computer side presses: the nearest fresh player goes to the carrier, the second covers the
// carrier's best pass lane, the rest hold their shape. A tired side presses less, so a long thread
// against a tired side is easier to weave.
import { dist } from '../core/vec.js';

/** Picks the presser and the lane-cutter for a defending side. */
export function pickPressers(defenders, carrier, laneTarget) {
  const outfield = defenders.filter((p) => !p.isKeeper && p.stun <= 0);
  let presser = null;
  let best = Infinity;
  for (const p of outfield) {
    const cost = dist(p, carrier) * (1.25 - 0.25 * p.breath);
    if (cost < best) {
      best = cost;
      presser = p;
    }
  }
  let cutter = null;
  if (laneTarget) {
    const mid = { x: (carrier.x + laneTarget.x) / 2, y: (carrier.y + laneTarget.y) / 2 };
    let bestCut = Infinity;
    for (const p of outfield) {
      if (p === presser) continue;
      const d = dist(p, mid);
      if (d < bestCut) {
        bestCut = d;
        cutter = p;
      }
    }
  }
  return { presser, cutter };
}

/** True when a pressing side should sprint at the carrier (close enough and with breath to spend). */
export function shouldSprintPress(presser, carrier, trigger = null) {
  if (trigger) return presser.breath > 0.15 && dist(presser, carrier) < 20;
  return presser.breath > 0.35 && dist(presser, carrier) < 14;
}

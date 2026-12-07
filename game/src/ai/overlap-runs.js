// The overlap: when a wide player carries the ball in the attacking half, the full-back behind him
// on the same flank bursts past on the outside, giving him a stitch down the line.
import { attackDir, PITCH } from '../pitch/pitch-geometry.js';
import { progressOf } from './formation-slide.js';

function flank(v) {
  return v < 0.3 ? -1 : v > 0.7 ? 1 : 0;
}

/** The full-back who should overlap `carrier`, or null. */
export function overlapper(state, carrier) {
  if (!carrier.slot || flank(carrier.slot.v) === 0 || carrier.role === 'DF') return null;
  if (progressOf(carrier, carrier.side, state.half) < 0.5) return null;
  return state.teams[carrier.side].players.find((p) => p.role === 'DF' && p.slot && flank(p.slot.v) === flank(carrier.slot.v) && !p.sentOff && p.breath > 0.4) ?? null;
}

/** The overlapping run: ten metres beyond the carrier, hugging the touchline. */
export function overlapSpot(p, carrier, state) {
  const dir = attackDir(p.side, state.half);
  const nearTouch = carrier.y < PITCH.centreSpot.y ? 4 : PITCH.width - 4;
  return { x: Math.max(2, Math.min(PITCH.length - 2, carrier.x + dir * 10)), y: nearTouch };
}

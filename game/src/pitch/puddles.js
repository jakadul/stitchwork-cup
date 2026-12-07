// Puddles: in a downpour, water stands on the pitch in a handful of places. A ball rolling into one
// is held up dead. Where the water lies changes from match to match; a downpour that arrives mid-match
// floods them slowly (grow 0..1).
import { makeRandom } from '../core/seeded-random.js';
import { PITCH } from './pitch-geometry.js';

/** Lays the puddles for a match (none unless it is pouring). */
export function layPuddles(weather, seed) {
  if (!weather || weather.id !== 'downpour') return [];
  const rng = makeRandom(seed * 13 + 9);
  const list = [];
  for (let i = 0; i < 7; i++) {
    list.push({ x: rng.range(14, PITCH.length - 14), y: rng.range(6, PITCH.width - 6), rx: rng.range(2.2, 4.2), ry: rng.range(1.4, 2.6) });
  }
  return list;
}

export function inPuddle(puddles, x, y) {
  for (const p of puddles ?? []) {
    const g = p.grow ?? 1;
    if (g < 0.05) continue;
    const u = (x - p.x) / (p.rx * g);
    const v = (y - p.y) / (p.ry * g);
    if (u * u + v * v < 1) return p;
  }
  return null;
}

/** Slows a rolling ball sitting in water. */
export function puddleDrag(ball, puddles, dt) {
  if (ball.owner || ball.z > 0.2 || !inPuddle(puddles, ball.x, ball.y)) return;
  const k = Math.max(0, 1 - 4.5 * dt);
  ball.vx *= k;
  ball.vy *= k;
}

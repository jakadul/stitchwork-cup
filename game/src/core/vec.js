// Plain 2D helpers on {x, y} objects in pitch metres.

export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const len = (x, y) => Math.hypot(x, y);
export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
export const lerp = (a, b, t) => a + (b - a) * t;

export function norm(x, y) {
  const l = Math.hypot(x, y);
  return l > 1e-6 ? { x: x / l, y: y / l } : { x: 0, y: 0 };
}

/** Shortest distance from point p to the segment a-b, and how far along it the closest point sits (0..1). */
export function segmentDistance(p, a, b) {
  const abx = b.x - a.x;
  const aby = b.y - a.y;
  const l2 = abx * abx + aby * aby;
  const t = l2 > 0 ? clamp(((p.x - a.x) * abx + (p.y - a.y) * aby) / l2, 0, 1) : 0;
  return { d: Math.hypot(a.x + abx * t - p.x, a.y + aby * t - p.y), t };
}

export function angleTo(a, b) {
  return Math.atan2(b.y - a.y, b.x - a.x);
}

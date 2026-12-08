// Draws turf blades and rain droplets kicked up by slide tackles and hard cuts.
import { project } from './broadcast-camera.js';

export function drawTurfSpray(ctx, cam, state) {
  if (!state.fx || !state.fx.length) return;
  ctx.save();
  for (const fx of state.fx) {
    if (fx.kind !== 'turf') continue;
    const age = state.t - fx.t;
    if (age < 0 || age > 0.65) continue;
    const x = fx.x + fx.vx * age;
    const y = fx.y + fx.vy * age;
    const z = Math.max(0.02, fx.z + fx.vz * age - 4.8 * age * age);
    const p = project(cam, x, y, z);
    ctx.globalAlpha = Math.max(0, 1 - age / 0.65) * 0.85;
    ctx.fillStyle = fx.wet ? '#c8e4ff' : '#2d5c2b';
    const r = Math.max(1.5, p.s * 0.08);
    ctx.fillRect(p.x - r, p.y - r, r * 2, r * 1.6);
  }
  ctx.restore();
}

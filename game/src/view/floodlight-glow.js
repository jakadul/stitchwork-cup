// Floodlights after dark: each pylon's lamp bank blooms with a soft halo, and four pale pools of light
// lie on the grass under them. Drawn over the dusk tint, so the evening and the downpour look lit,
// not just dimmed.
import { project } from './broadcast-camera.js';
import { PITCH } from '../pitch/pitch-geometry.js';

const PYLONS = [-14, 30, 75, PITCH.length + 14];

export function drawFloodlightGlow(ctx, cam, weather, t) {
  const dusk = weather.dusk ?? 0;
  if (dusk < 0.3) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const lx of PYLONS) {
    const top = project(cam, lx, 106, 40);
    const r = top.s * 14;
    const g = ctx.createRadialGradient(top.x, top.y, 1, top.x, top.y, r);
    const a = 0.32 * dusk * (0.92 + 0.08 * Math.sin(t * 2 + lx));
    g.addColorStop(0, `rgba(255,248,214,${a})`);
    g.addColorStop(1, 'rgba(255,248,214,0)');
    ctx.fillStyle = g;
    ctx.fillRect(top.x - r, top.y - r, r * 2, r * 2);
    // The pool of light on the grass, thrown toward the near touchline.
    const pool = project(cam, Math.max(4, Math.min(PITCH.length - 4, lx)), 44, 0);
    const pr = pool.s * 26;
    const pg = ctx.createRadialGradient(pool.x, pool.y, 1, pool.x, pool.y, pr);
    pg.addColorStop(0, `rgba(220,235,255,${0.07 * dusk})`);
    pg.addColorStop(1, 'rgba(220,235,255,0)');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.ellipse(pool.x, pool.y, pr, pr * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

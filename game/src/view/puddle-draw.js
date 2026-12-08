// Puddles on the grass: dark water with a pale sheen of the floodlights and rain rings on top.
import { project } from './broadcast-camera.js';

export function drawPuddles(ctx, cam, state) {
  for (const p of state.puddles ?? []) {
    const g = p.grow ?? 1;
    if (g < 0.05) continue;
    const c = project(cam, p.x, p.y, 0);
    const rx = Math.abs(project(cam, p.x + p.rx * g, p.y, 0).x - c.x);
    const ry = Math.abs(project(cam, p.x, p.y + p.ry * g, 0).y - c.y);
    ctx.fillStyle = 'rgba(135,195,225,0.16)';
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, rx, Math.max(2, ry), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(225,245,255,0.32)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      const ph = (state.t * 0.9 + i * 0.33 + p.x) % 1;
      ctx.beginPath();
      ctx.ellipse(c.x + (i - 1) * rx * 0.4, c.y, rx * 0.25 * ph, Math.max(1, ry * 0.25 * ph), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

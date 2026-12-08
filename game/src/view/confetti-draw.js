// Draws goal confetti ribbons and golden sparks in perspective behind and above the goalmouth.
import { project } from './broadcast-camera.js';

export function drawGoalConfetti(ctx, cam, state) {
  const list = state.confetti;
  if (!list || !list.length) return;
  ctx.save();
  for (const c of list) {
    const p = project(cam, c.x, c.y, c.z);
    if (p.x < -12 || p.x > 1036 || p.y < -12 || p.y > 652) continue;
    const alpha = Math.min(1, Math.max(0, 1 - (c.age - 2.6) / 1.6));
    ctx.globalAlpha = alpha;
    const w = Math.max(2.5, p.s * c.size);
    if (c.spark) {
      ctx.fillStyle = '#fff5b8';
      ctx.beginPath();
      ctx.arc(p.x, p.y, w * 0.45, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(c.spin);
    ctx.fillStyle = c.color;
    ctx.fillRect(-w * 0.65, -w * 0.3, w * 1.3, w * 0.6);
    ctx.restore();
  }
  ctx.restore();
}

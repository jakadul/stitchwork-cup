// A loaded shot in flight leaves a glowing streak in its side's thread colour; five stitches or more
// throws sparks off it too, so a rocket reads from across the ground.
import { project } from './broadcast-camera.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';

export function drawRocketTrail(ctx, cam, state) {
  const ball = state.ball;
  const kick = ball.lastKick;
  if (ball.owner || !kick || kick.kind !== 'shot' || (kick.stitches ?? 0) < 3 || state.t - kick.t > 1.6) return;
  const trail = ball.trail;
  if (!trail || trail.length < 3) return;
  const colour = THREAD_COLOURS[kick.by.side];
  ctx.save();
  ctx.lineCap = 'round';
  ctx.shadowColor = colour;
  ctx.shadowBlur = 12;
  for (let i = 1; i < trail.length; i++) {
    const a = project(cam, trail[i - 1].x, trail[i - 1].y, trail[i - 1].z + 0.11);
    const b = project(cam, trail[i].x, trail[i].y, trail[i].z + 0.11);
    ctx.strokeStyle = colour;
    ctx.globalAlpha = (i / trail.length) * 0.8;
    ctx.lineWidth = Math.max(2, b.s * 0.32 * (i / trail.length) * (kick.stitches / 4));
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  if (kick.stitches >= 5) {
    const p = project(cam, ball.x, ball.y, ball.z + 0.11);
    for (let k = 0; k < 6; k++) {
      const ang = state.t * 20 + k;
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = 0.8;
      ctx.fillRect(p.x - Math.cos(ang) * p.s * 0.5 - 1, p.y + Math.sin(ang) * p.s * 0.3 - 1, 2.5, 2.5);
    }
  }
  ctx.restore();
}

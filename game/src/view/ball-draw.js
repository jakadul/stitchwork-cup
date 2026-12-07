// The ball: a shadow on the grass that shrinks as it rises (so a lofted pass and a rising shot read at a
// glance), a white leather ball with dark panels, and a speed streak when it is struck hard.
import { project } from './broadcast-camera.js';

export function drawBall(ctx, cam, ball, t) {
  const sh = project(cam, ball.x, ball.y, 0);
  const lift = Math.min(1, ball.z / 6);
  ctx.fillStyle = `rgba(0,0,0,${0.38 - lift * 0.22})`;
  ctx.beginPath();
  ctx.ellipse(sh.x, sh.y, sh.s * (0.2 + lift * 0.18), sh.s * (0.08 + lift * 0.06), 0, 0, Math.PI * 2);
  ctx.fill();
  const speed = Math.hypot(ball.vx, ball.vy, ball.vz);
  if (speed > 12 && ball.trail.length > 2) {
    ctx.lineCap = 'round';
    for (let i = 1; i < ball.trail.length; i++) {
      const a = project(cam, ball.trail[i - 1].x, ball.trail[i - 1].y, ball.trail[i - 1].z + 0.11);
      const b = project(cam, ball.trail[i].x, ball.trail[i].y, ball.trail[i].z + 0.11);
      ctx.strokeStyle = `rgba(255,255,255,${(i / ball.trail.length) * 0.55})`;
      ctx.lineWidth = Math.max(1.5, b.s * 0.2 * (i / ball.trail.length));
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.lineCap = 'butt';
  }
  const p = project(cam, ball.x, ball.y, ball.z + 0.11);
  const r = Math.max(3.2, p.s * 0.17);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#1c1c22';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  const spin = (ball.x + ball.y) * 1.7 + t;
  ctx.fillStyle = '#1c1c22';
  for (let i = 0; i < 3; i++) {
    const a = spin + (i * Math.PI * 2) / 3;
    ctx.beginPath();
    ctx.arc(p.x + Math.cos(a) * r * 0.5, p.y + Math.sin(a) * r * 0.5, r * 0.26, 0, Math.PI * 2);
    ctx.fill();
  }
}

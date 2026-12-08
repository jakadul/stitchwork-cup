// The ball: a shadow on the grass that shrinks and offsets as it rises (so a lofted pass and a
// rising shot read at a glance), a high-contrast leather ball with a soft halo, and a crisp speed
// streak & rising arc trail so it stays readable at speed even at thumbnail scale.
import { project } from './broadcast-camera.js';

export function drawBall(ctx, cam, ball, t) {
  const sh = project(cam, ball.x, ball.y, 0);
  const lift = Math.min(1, ball.z / 5.5);
  ctx.fillStyle = `rgba(0,0,0,${0.44 - lift * 0.24})`;
  ctx.beginPath();
  ctx.ellipse(sh.x, sh.y, sh.s * (0.25 + lift * 0.2), sh.s * (0.1 + lift * 0.07), 0, 0, Math.PI * 2);
  ctx.fill();
  const speed = Math.hypot(ball.vx, ball.vy, ball.vz);
  if (speed > 9 && ball.trail.length > 2) {
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 1; i < ball.trail.length; i++) {
      const a = project(cam, ball.trail[i - 1].x, ball.trail[i - 1].y, ball.trail[i - 1].z + 0.12);
      const b = project(cam, ball.trail[i].x, ball.trail[i].y, ball.trail[i].z + 0.12);
      const f = i / ball.trail.length;
      ctx.strokeStyle = `rgba(255,255,255,${f * 0.72})`;
      ctx.lineWidth = Math.max(1.8, b.s * 0.24 * f);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      // Rising height dots along a lifted pass or shot so arc elevation reads instantly.
      if (ball.trail[i].z > 0.35 && i % 2 === 0) {
        ctx.fillStyle = `rgba(255,235,160,${f * 0.75})`;
        ctx.beginPath();
        ctx.arc(b.x, b.y, Math.max(1.8, b.s * 0.08), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
  const p = project(cam, ball.x, ball.y, ball.z + 0.14);
  const r = Math.max(5.4, p.s * (0.28 + lift * 0.05));
  // Bright warm-gold rim halo so the leather match ball reads instantaneously at thumbnail & speed scale.
  ctx.save();
  const halo = ctx.createRadialGradient(p.x, p.y, r * 0.6, p.x, p.y, r * 2.15);
  halo.addColorStop(0, speed > 8 ? 'rgba(255,232,120,0.68)' : 'rgba(255,246,195,0.52)');
  halo.addColorStop(1, 'rgba(255,232,120,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(p.x, p.y, r * 2.15, 0, Math.PI * 2);
  ctx.fill();
  const sph = ctx.createRadialGradient(p.x - r * 0.34, p.y - r * 0.36, r * 0.12, p.x, p.y, r);
  sph.addColorStop(0, '#ffffff');
  sph.addColorStop(0.68, '#f1f4f8');
  sph.addColorStop(1, '#bcc7d6');
  ctx.fillStyle = sph;
  ctx.strokeStyle = '#0a0e18';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  const spin = (ball.x + ball.y) * 1.7 + t;
  ctx.fillStyle = '#141a26';
  for (let i = 0; i < 3; i++) {
    const a = spin + (i * Math.PI * 2) / 3;
    ctx.beginPath();
    ctx.arc(p.x + Math.cos(a) * r * 0.48, p.y + Math.sin(a) * r * 0.48, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

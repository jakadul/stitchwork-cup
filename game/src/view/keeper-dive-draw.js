// Action poses for dramatic moments: full-stretch horizontal diving goalkeeper with outstretched
// gloves, and low committed slide-tackle pose kicking across the grass.
import { project } from './broadcast-camera.js';

/** Draws a goalkeeper at full horizontal stretch diving toward a shot. */
export function drawDivingKeeper(ctx, cam, p, kit) {
  const foot = project(cam, p.x, p.y, 0);
  const s = foot.s;
  if (foot.x < -60 || foot.x > 1084) return;
  const dir = p.diveDir ?? (p.vy >= 0 ? 1 : -1);
  const lift = Math.min(1, p.dive ?? 0.5) * 0.65 * s;
  const cx = foot.x;
  const cy = foot.y - s * 0.42 - lift;
  const angle = dir >= 0 ? -0.32 : Math.PI + 0.32;
  ctx.save();
  // Ground shadow directly beneath the airborne body.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(foot.x, foot.y + s * 0.05, s * 0.92, s * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(cx, cy);
  ctx.rotate(angle);
  const bodyL = s * 0.85;
  const bodyH = s * 0.34;
  // Trailing legs & boots.
  ctx.lineCap = 'round';
  ctx.strokeStyle = kit.socks;
  ctx.lineWidth = Math.max(2, s * 0.14);
  for (const k of [-0.12, 0.12]) {
    ctx.beginPath();
    ctx.moveTo(-bodyL * 0.35, k * s);
    ctx.lineTo(-bodyL * 0.95, k * s * 1.4);
    ctx.stroke();
    ctx.fillStyle = '#111';
    ctx.fillRect(-bodyL * 1.05, k * s * 1.4 - s * 0.05, s * 0.14, s * 0.1);
  }
  // Shorts.
  ctx.fillStyle = '#181c26';
  ctx.fillRect(-bodyL * 0.44, -bodyH * 0.5, bodyL * 0.32, bodyH);
  // Keeper jersey with dark outline.
  ctx.fillStyle = kit.keeper;
  ctx.strokeStyle = 'rgba(10,14,22,0.75)';
  ctx.lineWidth = 1.2;
  ctx.fillRect(-bodyL * 0.14, -bodyH * 0.52, bodyL * 0.56, bodyH * 1.04);
  ctx.strokeRect(-bodyL * 0.14, -bodyH * 0.52, bodyL * 0.56, bodyH * 1.04);
  // Outstretched arms & bright goalkeeper gloves.
  ctx.strokeStyle = kit.keeper;
  ctx.lineWidth = Math.max(2, s * 0.13);
  for (const k of [-0.14, 0.14]) {
    ctx.beginPath();
    ctx.moveTo(bodyL * 0.36, k * s);
    ctx.lineTo(bodyL * 0.96, k * s * 0.7);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(bodyL * 1.0, k * s * 0.7, Math.max(2.2, s * 0.11), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  // Head & hair.
  ctx.fillStyle = p.skin;
  ctx.beginPath();
  ctx.arc(bodyL * 0.54, -bodyH * 0.15, s * 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = p.hair;
  ctx.beginPath();
  ctx.arc(bodyL * 0.51, -bodyH * 0.22, s * 0.14, Math.PI * 0.7, Math.PI * 1.85);
  ctx.fill();
  ctx.restore();
}

/** Draws an outfield player committed to a low slide tackle along `p.slideDir`. */
export function drawSlidingPlayer(ctx, cam, p, kit) {
  const foot = project(cam, p.x, p.y, 0);
  const s = foot.s;
  if (foot.x < -50 || foot.x > 1074) return;
  const dx = Math.cos(p.slideDir ?? p.facing);
  const flip = dx >= 0 ? 1 : -1;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath();
  ctx.ellipse(foot.x, foot.y + s * 0.04, s * 0.85, s * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(foot.x, foot.y - s * 0.22);
  ctx.scale(flip, 1);
  // Extended tackling leg forward.
  ctx.lineCap = 'round';
  ctx.strokeStyle = kit.socks;
  ctx.lineWidth = Math.max(2.2, s * 0.15);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(s * 0.78, s * 0.1);
  ctx.stroke();
  ctx.fillStyle = '#111';
  ctx.fillRect(s * 0.72, s * 0.04, s * 0.18, s * 0.1);
  // Tucked trailing leg.
  ctx.beginPath();
  ctx.moveTo(-s * 0.05, s * 0.04);
  ctx.lineTo(s * 0.26, s * 0.18);
  ctx.stroke();
  // Shorts & reclining torso.
  ctx.fillStyle = kit.shorts;
  ctx.fillRect(-s * 0.26, -s * 0.12, s * 0.32, s * 0.24);
  ctx.fillStyle = kit.shirt;
  ctx.strokeStyle = 'rgba(10,14,22,0.75)';
  ctx.lineWidth = 1.2;
  ctx.fillRect(-s * 0.68, -s * 0.24, s * 0.46, s * 0.3);
  ctx.strokeRect(-s * 0.68, -s * 0.24, s * 0.46, s * 0.3);
  // Head tilted upright watching the ball.
  ctx.fillStyle = p.skin;
  ctx.beginPath();
  ctx.arc(-s * 0.74, -s * 0.22, s * 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = p.hair;
  ctx.beginPath();
  ctx.arc(-s * 0.76, -s * 0.26, s * 0.14, Math.PI, 0);
  ctx.fill();
  ctx.restore();
}

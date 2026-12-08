// A footballer drawn in perspective: shadow, striding legs and socks, shorts, a shaded shirt in
// the club's pattern with crisp outline and squad number, swinging arms, head and hair. Diving
// keepers and sliding tacklers delegate to dedicated action poses.
import { project } from './broadcast-camera.js';
import { paintShirt } from './kit-paint.js';
import { drawDivingKeeper, drawSlidingPlayer } from './keeper-dive-draw.js';

export function drawPlayer(ctx, cam, p, kit, opts = {}) {
  if (p.isKeeper && p.dive > 0.05) {
    drawDivingKeeper(ctx, cam, p, kit);
    if (opts.label) {
      const f = project(cam, p.x, p.y, 0);
      drawNameTag(ctx, f.x, f.y - f.s * 1.4, p, opts.labelColor);
    }
    return;
  }
  if (!p.isKeeper && p.sliding > 0.05) {
    drawSlidingPlayer(ctx, cam, p, kit);
    if (opts.label) {
      const f = project(cam, p.x, p.y, 0);
      drawNameTag(ctx, f.x, f.y - f.s * 1.15, p, opts.labelColor);
    }
    return;
  }
  const foot = project(cam, p.x, p.y, 0);
  const s = foot.s;
  if (foot.x < -40 || foot.x > 1064) return;
  const h = 1.88 * s;
  const down = p.stun > 0 ? 0.5 : 1;
  const sway = Math.sin(p.stride ?? 0);
  const speed = Math.hypot(p.vx, p.vy);
  const stride = Math.min(1, speed / 5) * 0.34 * s;
  const facingX = Math.cos(p.facing);
  // Crisp soft shadow grounded beneath the boots.
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.ellipse(foot.x + s * 0.22, foot.y + s * 0.06, s * 0.56, s * 0.19, 0, 0, Math.PI * 2);
  ctx.fill();
  const hip = foot.y - h * 0.47 * down;
  const shoulder = foot.y - h * 0.78 * down;
  const headY = foot.y - h * (p.celebrate === 'slump' ? 0.84 : 0.91) * down;
  const bodyW = s * 0.5;
  const keeperShirt = p.isKeeper ? kit.keeper : null;
  // Legs and socks.
  ctx.lineCap = 'round';
  for (const k of [-1, 1]) {
    const fx = foot.x + k * s * 0.11 + sway * k * stride;
    ctx.strokeStyle = p.skin;
    ctx.lineWidth = Math.max(2, s * 0.15);
    ctx.beginPath();
    ctx.moveTo(foot.x + k * s * 0.11, hip);
    ctx.lineTo(fx, foot.y - h * 0.14);
    ctx.stroke();
    ctx.strokeStyle = kit.socks;
    ctx.lineWidth = Math.max(2, s * 0.17);
    ctx.beginPath();
    ctx.moveTo(fx, foot.y - h * 0.22);
    ctx.lineTo(fx, foot.y - s * 0.04);
    ctx.stroke();
    ctx.fillStyle = '#10141c';
    ctx.fillRect(fx - s * 0.08 + facingX * s * 0.03, foot.y - s * 0.08, s * 0.2, s * 0.09);
  }
  // Shorts with subtle dark trim.
  ctx.fillStyle = keeperShirt ? '#181c26' : kit.shorts;
  ctx.fillRect(foot.x - bodyW / 2, hip - h * 0.08, bodyW, h * 0.14);
  ctx.strokeStyle = 'rgba(10,14,22,0.55)';
  ctx.lineWidth = 1;
  ctx.strokeRect(foot.x - bodyW / 2, hip - h * 0.08, bodyW, h * 0.14);
  // Arms behind and in front of the shirt.
  ctx.strokeStyle = keeperShirt ?? kit.shirt;
  ctx.lineWidth = Math.max(2, s * 0.14);
  for (const k of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(foot.x + k * bodyW * 0.48, shoulder + s * 0.05);
    if (p.celebrate === 'arms') ctx.lineTo(foot.x + k * bodyW * 0.98, shoulder - h * 0.26);
    else ctx.lineTo(foot.x + k * bodyW * 0.76 - sway * k * stride * 0.6, shoulder + h * 0.25);
    ctx.stroke();
  }
  if (p.captain && s > 9) {
    ctx.strokeStyle = '#ffd23a';
    ctx.lineWidth = Math.max(2, s * 0.14);
    const ax = foot.x - bodyW * 0.62;
    ctx.beginPath();
    ctx.moveTo(ax - s * 0.06, shoulder + h * 0.09);
    ctx.lineTo(ax + s * 0.04, shoulder + h * 0.11);
    ctx.stroke();
  }
  // Shirt with subtle dark outline & top-shoulder lighting highlight so kits read crisply on grass.
  paintShirt(ctx, foot.x - bodyW / 2, shoulder, bodyW, hip - shoulder, keeperShirt ? { ...kit, shirt: keeperShirt, pattern: 'plain' } : kit);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(foot.x - bodyW / 2, shoulder, bodyW, Math.max(1.5, (hip - shoulder) * 0.22));
  ctx.strokeStyle = 'rgba(10,14,22,0.72)';
  ctx.lineWidth = 1.1;
  ctx.strokeRect(foot.x - bodyW / 2, shoulder, bodyW, hip - shoulder);
  if (s > 10) {
    ctx.fillStyle = kit.pattern === 'plain' || keeperShirt ? kit.trim : '#ffffff';
    ctx.font = `800 ${Math.round(s * 0.37)}px "Trebuchet MS", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.lineWidth = 1.8;
    ctx.strokeText(String(p.num), foot.x, (shoulder + hip) / 2);
    ctx.fillText(String(p.num), foot.x, (shoulder + hip) / 2);
  }
  // Head and hair with crisp edge.
  ctx.fillStyle = p.skin;
  ctx.beginPath();
  ctx.arc(foot.x, headY, s * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(12,16,24,0.6)';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.fillStyle = p.hair;
  ctx.beginPath();
  ctx.arc(foot.x, headY - s * 0.03, s * 0.16, Math.PI, 0);
  ctx.fill();
  ctx.lineCap = 'butt';
  if (opts.label) drawNameTag(ctx, foot.x, headY - s * 0.48, p, opts.labelColor);
}

function drawNameTag(ctx, x, y, p, color) {
  const text = `${p.num} ${p.name}`;
  ctx.font = '700 13px "Trebuchet MS", sans-serif';
  const w = ctx.measureText(text).width + 14;
  ctx.fillStyle = 'rgba(10,14,26,0.88)';
  ctx.fillRect(x - w / 2, y - 19, w, 19);
  ctx.fillStyle = color ?? '#ffd23a';
  ctx.fillRect(x - w / 2, y - 2, w, 2);
  ctx.beginPath();
  ctx.moveTo(x - 5, y);
  ctx.lineTo(x + 5, y);
  ctx.lineTo(x, y + 6);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y - 9);
}

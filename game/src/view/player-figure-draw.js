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
  const rawS = foot.s;
  // Boost sprite presence slightly in wide bowl view so every kit & squad number reads crisply.
  const s = rawS < 11 ? rawS * (1 + (11 - rawS) * 0.085) : rawS;
  if (foot.x < -40 || foot.x > 1064) return;
  const h = 2.48 * s;
  const down = p.stun > 0 ? 0.5 : 1;
  const sway = Math.sin(p.stride ?? 0);
  const speed = Math.hypot(p.vx, p.vy);
  const stride = Math.min(1, speed / 5) * 0.36 * s;
  const facingX = Math.cos(p.facing);
  // Crisp soft shadow grounded beneath the boots.
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(foot.x + s * 0.2, foot.y + s * 0.06, s * 0.68, s * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();
  const hip = foot.y - h * 0.45 * down;
  const shoulder = foot.y - h * 0.78 * down;
  const headY = foot.y - h * (p.celebrate === 'slump' ? 0.85 : 0.92) * down;
  const bodyW = s * 0.72;
  const keeperShirt = p.isKeeper ? kit.keeper : null;
  // Legs and socks.
  ctx.lineCap = 'round';
  for (const k of [-1, 1]) {
    const fx = foot.x + k * s * 0.14 + sway * k * stride;
    ctx.strokeStyle = p.skin;
    ctx.lineWidth = Math.max(2.3, s * 0.18);
    ctx.beginPath();
    ctx.moveTo(foot.x + k * s * 0.14, hip);
    ctx.lineTo(fx, foot.y - h * 0.14);
    ctx.stroke();
    ctx.strokeStyle = kit.socks;
    ctx.lineWidth = Math.max(2.5, s * 0.2);
    ctx.beginPath();
    ctx.moveTo(fx, foot.y - h * 0.22);
    ctx.lineTo(fx, foot.y - s * 0.04);
    ctx.stroke();
    ctx.fillStyle = '#0d1118';
    ctx.fillRect(fx - s * 0.09 + facingX * s * 0.03, foot.y - s * 0.09, s * 0.22, s * 0.1);
  }
  // Shorts with bold dark ink trim.
  ctx.fillStyle = keeperShirt ? '#181c26' : kit.shorts;
  ctx.fillRect(foot.x - bodyW / 2, hip - h * 0.08, bodyW, h * 0.15);
  ctx.strokeStyle = 'rgba(8,12,20,0.85)';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(foot.x - bodyW / 2, hip - h * 0.08, bodyW, h * 0.15);
  // Arms behind and in front of the shirt.
  ctx.strokeStyle = keeperShirt ?? kit.shirt;
  ctx.lineWidth = Math.max(2.6, s * 0.18);
  for (const k of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(foot.x + k * bodyW * 0.48, shoulder + s * 0.06);
    if (p.celebrate === 'arms') ctx.lineTo(foot.x + k * bodyW * 0.98, shoulder - h * 0.26);
    else ctx.lineTo(foot.x + k * bodyW * 0.78 - sway * k * stride * 0.6, shoulder + h * 0.24);
    ctx.stroke();
  }
  if (p.captain && s > 8.5) {
    ctx.strokeStyle = '#ffd23a';
    ctx.lineWidth = Math.max(2, s * 0.15);
    const ax = foot.x - bodyW * 0.62;
    ctx.beginPath();
    ctx.moveTo(ax - s * 0.06, shoulder + h * 0.09);
    ctx.lineTo(ax + s * 0.04, shoulder + h * 0.11);
    ctx.stroke();
  }
  // Shirt with bold dark ink outline & shoulder lighting so every kit reads crisply at thumbnail size.
  paintShirt(ctx, foot.x - bodyW / 2, shoulder, bodyW, hip - shoulder, keeperShirt ? { ...kit, shirt: keeperShirt, pattern: 'plain' } : kit);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(foot.x - bodyW / 2, shoulder, bodyW, Math.max(2, (hip - shoulder) * 0.24));
  ctx.strokeStyle = 'rgba(8,12,20,0.92)';
  ctx.lineWidth = 1.65;
  ctx.strokeRect(foot.x - bodyW / 2, shoulder, bodyW, hip - shoulder);
  if (s > 7.5) {
    ctx.fillStyle = kit.pattern === 'plain' || keeperShirt ? kit.trim : '#ffffff';
    ctx.font = `900 ${Math.round(s * 0.45)}px "Trebuchet MS", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = 'rgba(0,0,0,0.82)';
    ctx.lineWidth = 2.3;
    ctx.strokeText(String(p.num), foot.x, (shoulder + hip) / 2);
    ctx.fillText(String(p.num), foot.x, (shoulder + hip) / 2);
  }
  // Head and hair with crisp ink silhouette.
  ctx.fillStyle = p.skin;
  ctx.beginPath();
  ctx.arc(foot.x, headY, s * 0.21, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(8,12,20,0.86)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = p.hair;
  ctx.beginPath();
  ctx.arc(foot.x, headY - s * 0.04, s * 0.21, Math.PI, 0);
  ctx.fill();
  ctx.lineCap = 'butt';
  // Mini stamina strip under non-keeper players with reduced breath or when selected.
  if (!p.isKeeper && (opts.label || p.breath < 0.72)) {
    const bw = Math.max(18, s * 1.15);
    const bx = foot.x - bw / 2;
    const by = foot.y + s * 0.22;
    ctx.fillStyle = 'rgba(8,12,22,0.75)';
    ctx.fillRect(bx, by, bw, 3.2);
    ctx.fillStyle = p.breath > 0.5 ? '#5fe07a' : p.breath > 0.28 ? '#ffd23a' : '#ff5548';
    ctx.fillRect(bx + 0.5, by + 0.5, (bw - 1) * Math.max(0, Math.min(1, p.breath)), 2.2);
  }
  if (opts.label) drawNameTag(ctx, foot.x, headY - s * 0.56, p, opts.labelColor);
}

function drawNameTag(ctx, x, y, p, color) {
  const text = `${p.num} ${p.name.toUpperCase()}`;
  ctx.font = '900 12px "Trebuchet MS", sans-serif';
  const w = ctx.measureText(text).width + 14;
  ctx.fillStyle = 'rgba(10,14,26,0.92)';
  ctx.fillRect(x - w / 2, y - 21, w, 21);
  ctx.fillStyle = color ?? '#ffd23a';
  ctx.fillRect(x - w / 2, y - 3, w, 3);
  ctx.beginPath();
  ctx.moveTo(x - 5, y);
  ctx.lineTo(x + 5, y);
  ctx.lineTo(x, y + 5);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y - 11.5);
}

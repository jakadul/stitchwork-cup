// Pitch depth and surface polish: subtle cross-mow turf sheen, touchline aprons, shaded technical
// dugouts behind the far touchline, and warm stadium depth shading so the grass feels rich, not flat.
import { project } from './broadcast-camera.js';
import { PITCH } from '../pitch/pitch-geometry.js';

function quad(ctx, cam, pts, fill) {
  ctx.beginPath();
  pts.forEach(([x, y, z], i) => {
    const p = project(cam, x, y, z ?? 0);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

/** Draws subtle cross-mow bands, shaded touchline perimeter, team dugouts, and corner flags. */
export function drawPitchPolish(ctx, cam, weather, t) {
  ctx.save();
  // Subtle horizontal cross-cut mow bands so the turf reads like groomed stadium grass.
  const bands = 6;
  const bw = PITCH.width / bands;
  for (let i = 0; i < bands; i += 2) {
    quad(ctx, cam, [[0, i * bw], [PITCH.length, i * bw], [PITCH.length, (i + 1) * bw], [0, (i + 1) * bw]], 'rgba(255,255,235,0.028)');
  }

  // Richer deep-green shadow strip immediately in front of the far advertising boards & end stands.
  quad(ctx, cam, [[-14, 68.5], [PITCH.length + 14, 68.5], [PITCH.length + 14, 71.2], [-14, 71.2]], 'rgba(8,24,14,0.30)');
  quad(ctx, cam, [[-6.2, -4], [-0.4, -4], [-0.4, 71], [-6.2, 71]], 'rgba(8,22,14,0.22)');
  quad(ctx, cam, [[PITCH.length + 0.4, -4], [PITCH.length + 6.2, -4], [PITCH.length + 6.2, 71], [PITCH.length + 0.4, 71]], 'rgba(8,22,14,0.22)');

  // Two team dugouts / technical boxes flanking the halfway line near the far touchline.
  for (const dx of [38, 60]) {
    quad(ctx, cam, [[dx, 69.2, 0], [dx + 7.5, 69.2, 0], [dx + 7.5, 70.6, 0], [dx, 70.6, 0]], 'rgba(20,30,46,0.65)');
    quad(ctx, cam, [[dx + 0.4, 70.4, 0], [dx + 7.1, 70.4, 0], [dx + 7.1, 70.6, 1.5], [dx + 0.4, 70.6, 1.5]], 'rgba(26,38,58,0.82)');
    quad(ctx, cam, [[dx + 0.2, 69.6, 1.5], [dx + 7.3, 69.6, 1.5], [dx + 7.3, 70.8, 1.8], [dx + 0.2, 70.8, 1.8]], 'rgba(180,200,224,0.32)');
  }

  // Four corner flags fluttering gently with the wind.
  const wave = Math.sin(t * 6.5) * 0.35;
  for (const [fx, fy] of [[0, 0], [PITCH.length, 0], [0, PITCH.width], [PITCH.length, PITCH.width]]) {
    const base = project(cam, fx, fy, 0);
    const tip = project(cam, fx, fy, 1.35);
    if (base.x < -20 || base.x > 1044) continue;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1.2, base.s * 0.06);
    ctx.beginPath();
    ctx.moveTo(base.x, base.y);
    ctx.lineTo(tip.x, tip.y);
    ctx.stroke();
    ctx.fillStyle = '#ffd23a';
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.lineTo(tip.x + base.s * (0.45 + wave * 0.12), tip.y + base.s * 0.12);
    ctx.lineTo(tip.x, tip.y + base.s * 0.3);
    ctx.closePath();
    ctx.fill();
  }

  // Gentle broadcast lens vignette along the near/far grass borders to draw the eye to midfield.
  const vig = ctx.createRadialGradient(512, 340, 180, 512, 340, 620);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, weather.dusk > 0.2 ? 'rgba(6,10,20,0.34)' : 'rgba(6,16,12,0.18)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 150, 1024, 490);
  ctx.restore();
}

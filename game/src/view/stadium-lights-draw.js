// Sleek stadium roof fascia and volumetric LED floodlight beams: frames the upper edge cleanly
// behind the top HUD while letting the vibrant three-sided tiered crowd and pitch shine clearly.
import { VIEW_W } from './broadcast-camera.js';

const BANK_X = [170, 396, 628, 854];

/** Draws a light architectural roof shade at the very top edge while letting the tiered crowd shine vibrantly. */
export function drawStadiumCanopy(ctx, weather, t) {
  ctx.save();
  const canopy = ctx.createLinearGradient(0, 0, 0, 118);
  canopy.addColorStop(0, 'rgba(10,16,32,0.62)');
  canopy.addColorStop(0.5, 'rgba(12,20,38,0.28)');
  canopy.addColorStop(1, 'rgba(12,20,38,0)');
  ctx.fillStyle = canopy;
  ctx.fillRect(0, 0, VIEW_W, 118);

  // Subtle steel fascia accent along the very top edge.
  ctx.fillStyle = 'rgba(26,38,64,0.85)';
  ctx.fillRect(0, 0, VIEW_W, 4);
  ctx.fillStyle = 'rgba(255,216,84,0.42)';
  ctx.fillRect(0, 4, VIEW_W, 1.5);

  const intensity = 0.65 + (weather.dusk ?? 0) * 0.35;
  for (let i = 0; i < BANK_X.length; i++) {
    const bx = BANK_X[i];
    const by = 78;
    const flicker = 0.95 + 0.05 * Math.sin(t * 2.2 + i * 1.9);
    const h = ctx.createRadialGradient(bx, by, 2, bx, by, 42);
    h.addColorStop(0, `rgba(255,250,218,${Math.min(0.42, intensity * 0.52 * flicker)})`);
    h.addColorStop(1, 'rgba(255,250,218,0)');
    ctx.fillStyle = h;
    ctx.beginPath();
    ctx.arc(bx, by, 42, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Draws clean, subtle floodlight cones sweeping diagonally onto the emerald pitch. */
export function drawLightCones(ctx, weather, t) {
  const dusk = weather.dusk ?? 0;
  const wet = weather.wet ? 1 : 0;
  const baseAlpha = Math.max(0.025, 0.02 + dusk * 0.045 + wet * 0.015);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const cones = [
    [170, 82, 270, 440, 110],
    [854, 82, 754, 440, 110],
    [396, 82, 430, 400, 84],
    [628, 82, 594, 400, 84],
  ];
  for (let i = 0; i < cones.length; i++) {
    const [sx, sy, ex, ey, spread] = cones[i];
    const g = ctx.createLinearGradient(sx, sy, ex, ey);
    const pulse = 0.95 + 0.05 * Math.sin(t * 1.5 + i);
    g.addColorStop(0, `rgba(255,250,224,${baseAlpha * 1.35 * pulse})`);
    g.addColorStop(0.55, `rgba(232,245,255,${baseAlpha * 0.55 * pulse})`);
    g.addColorStop(1, 'rgba(232,245,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(sx - 16, sy);
    ctx.lineTo(sx + 16, sy);
    ctx.lineTo(ex + spread, ey);
    ctx.lineTo(ex - spread, ey);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

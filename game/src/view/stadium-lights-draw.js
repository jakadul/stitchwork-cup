// Sleek stadium roof fascia and volumetric LED floodlight beams: frames the upper edge cleanly
// behind the top HUD while letting the vibrant three-sided tiered crowd and pitch shine clearly.
import { VIEW_W } from './broadcast-camera.js';

const BANK_X = [98, 224, 800, 926];

/** Draws architectural stadium floodlight gantries and warm evening halogen halos in the sky corners. */
export function drawStadiumCanopy(ctx, weather, t) {
  ctx.save();
  const canopy = ctx.createLinearGradient(0, 0, 0, 108);
  canopy.addColorStop(0, 'rgba(8,14,32,0.58)');
  canopy.addColorStop(0.52, 'rgba(12,20,40,0.22)');
  canopy.addColorStop(1, 'rgba(12,20,40,0)');
  ctx.fillStyle = canopy;
  ctx.fillRect(0, 0, VIEW_W, 108);

  // Subtle steel fascia accent along the very top edge.
  ctx.fillStyle = 'rgba(24,36,62,0.88)';
  ctx.fillRect(0, 0, VIEW_W, 4);
  ctx.fillStyle = 'rgba(255,216,84,0.46)';
  ctx.fillRect(0, 4, VIEW_W, 1.5);

  const dusk = weather.dusk ?? 0;
  const intensity = 0.72 + dusk * 0.35;
  // Twin visible floodlight pylon banks framing the left and right twilight sky (completely clear of HUD).
  for (const [bx, dir] of [[86, 1], [938, -1]]) {
    const by = 34;
    ctx.strokeStyle = 'rgba(28,38,60,0.92)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx - dir * 18, 86);
    ctx.lineTo(bx, by);
    ctx.moveTo(bx - dir * 6, 86);
    ctx.lineTo(bx + dir * 4, by + 4);
    ctx.stroke();
    ctx.fillStyle = '#182236';
    ctx.strokeStyle = 'rgba(210,228,255,0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(bx - 24, by - 12, 48, 20, 3);
    ctx.fill();
    ctx.stroke();
    // 2x5 glowing halogen bulb matrix inside each stadium tower.
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 5; c++) {
        ctx.fillStyle = r === 0 ? '#fffbe6' : '#ffe89c';
        ctx.fillRect(bx - 20 + c * 8.5, by - 9 + r * 8, 6, 5.5);
      }
    }
    const flare = ctx.createRadialGradient(bx, by, 4, bx, by, 72);
    flare.addColorStop(0, `rgba(255,248,214,${Math.min(0.62, intensity * 0.56)})`);
    flare.addColorStop(0.38, `rgba(255,222,140,${Math.min(0.28, intensity * 0.24)})`);
    flare.addColorStop(1, 'rgba(255,222,140,0)');
    ctx.fillStyle = flare;
    ctx.beginPath();
    ctx.arc(bx, by, 72, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < BANK_X.length; i++) {
    const bx = BANK_X[i];
    const by = 78;
    const flicker = 0.95 + 0.05 * Math.sin(t * 2.2 + i * 1.9);
    const h = ctx.createRadialGradient(bx, by, 2, bx, by, 44);
    h.addColorStop(0, `rgba(255,250,218,${Math.min(0.4, intensity * 0.44 * flicker)})`);
    h.addColorStop(1, 'rgba(255,250,218,0)');
    ctx.fillStyle = h;
    ctx.beginPath();
    ctx.arc(bx, by, 44, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Draws clean atmospheric floodlight cones sweeping diagonally from the towers onto the emerald pitch. */
export function drawLightCones(ctx, weather, t) {
  const dusk = weather.dusk ?? 0;
  const wet = weather.wet ? 1 : 0;
  const baseAlpha = Math.max(0.03, 0.025 + dusk * 0.055 + wet * 0.015);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const cones = [
    [86, 36, 265, 455, 138],
    [938, 36, 759, 455, 138],
    [224, 78, 380, 420, 96],
    [800, 78, 644, 420, 96],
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

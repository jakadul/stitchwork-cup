// Architectural stadium canopy and floodlight banks: draws a sleek cantilevered roof beam across
// the top of the broadcast frame so the scoreboard and thread HUD sit over clean shadowed steelwork,
// with glowing LED floodlight pods casting warm volumetric light beams onto the pitch below.
import { VIEW_W } from './broadcast-camera.js';

const BANK_X = [64, 390, 634, 960];

/** Draws the shaded stadium canopy and soft night-stand depth wash so the pitch and HUD pop. */
export function drawStadiumCanopy(ctx, weather, t) {
  ctx.save();
  // Deep architectural canopy at top fading smoothly into a calm shaded stand wash behind the boards.
  const canopy = ctx.createLinearGradient(0, 0, 0, 210);
  canopy.addColorStop(0, 'rgba(8,12,24,0.97)');
  canopy.addColorStop(0.42, 'rgba(10,16,30,0.88)');
  canopy.addColorStop(0.64, 'rgba(10,16,30,0.52)');
  canopy.addColorStop(0.9, 'rgba(12,18,34,0.36)');
  canopy.addColorStop(1, 'rgba(12,18,34,0)');
  ctx.fillStyle = canopy;
  ctx.fillRect(0, 0, VIEW_W, 210);

  // Subtle metallic fascia girder & truss ribs framing the upper roof edge.
  ctx.fillStyle = 'rgba(22,31,52,0.92)';
  ctx.fillRect(0, 0, VIEW_W, 6);
  ctx.fillStyle = 'rgba(255,210,58,0.22)';
  ctx.fillRect(0, 6, VIEW_W, 1.5);
  ctx.strokeStyle = 'rgba(140,168,210,0.14)';
  ctx.lineWidth = 1;
  for (let x = 24; x < VIEW_W; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 6);
    ctx.lineTo(x + 28, 72);
    ctx.moveTo(x + 28, 6);
    ctx.lineTo(x, 72);
    ctx.stroke();
  }

  // Four stadium floodlight pods along the canopy edge with subtle shimmer.
  const intensity = 0.55 + (weather.dusk ?? 0) * 0.4 + (weather.wet ? 0.12 : 0);
  for (let i = 0; i < BANK_X.length; i++) {
    const bx = BANK_X[i];
    const by = i === 0 || i === 3 ? 98 : 94;
    ctx.fillStyle = '#182236';
    ctx.fillRect(bx - 24, by - 7, 48, 12);
    ctx.strokeStyle = 'rgba(180,205,235,0.35)';
    ctx.strokeRect(bx - 24, by - 7, 48, 12);
    const flicker = 0.94 + 0.06 * Math.sin(t * 2.4 + i * 1.7);
    ctx.fillStyle = `rgba(255,250,226,${Math.min(1, intensity * flicker)})`;
    for (let k = 0; k < 6; k++) {
      ctx.fillRect(bx - 20 + k * 7, by - 4, 5, 6);
    }
  }
  ctx.restore();
}

/** Draws soft diagonal volumetric floodlight beams sweeping across the stadium air onto the grass. */
export function drawLightCones(ctx, weather, t) {
  const dusk = weather.dusk ?? 0;
  const wet = weather.wet ? 1 : 0;
  const baseAlpha = Math.max(0.055, 0.04 + dusk * 0.085 + wet * 0.03);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const cones = [
    [64, 102, 230, 520, 120],
    [960, 102, 794, 520, 120],
    [390, 96, 430, 440, 88],
    [634, 96, 594, 440, 88],
  ];
  for (let i = 0; i < cones.length; i++) {
    const [sx, sy, ex, ey, spread] = cones[i];
    const g = ctx.createLinearGradient(sx, sy, ex, ey);
    const pulse = 0.95 + 0.05 * Math.sin(t * 1.6 + i);
    g.addColorStop(0, `rgba(255,248,220,${baseAlpha * 1.5 * pulse})`);
    g.addColorStop(0.55, `rgba(220,240,255,${baseAlpha * 0.65 * pulse})`);
    g.addColorStop(1, 'rgba(220,240,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(sx - 18, sy);
    ctx.lineTo(sx + 18, sy);
    ctx.lineTo(ex + spread, ey);
    ctx.lineTo(ex - spread, ey);
    ctx.closePath();
    ctx.fill();

    // Soft halo immediately around the LED lamp bank.
    const h = ctx.createRadialGradient(sx, sy - 2, 2, sx, sy - 2, 54);
    h.addColorStop(0, `rgba(255,252,232,${Math.min(0.42, baseAlpha * 3.4)})`);
    h.addColorStop(1, 'rgba(255,252,232,0)');
    ctx.fillStyle = h;
    ctx.beginPath();
    ctx.arc(sx, sy - 2, 54, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

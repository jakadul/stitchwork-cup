// Records real 3D shot trajectory telemetry (peak rise height in metres, strike speed in km/h,
// ground shadow curve, and live stadium crowd decibels) and draws the rising shot flight arc on
// loaded strikes and goal celebrations.
import { project } from '../view/broadcast-camera.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';

/** Starts tracking a shot's real flight curve as soon as it leaves the striker's boot. */
export function startShotTelemetry(state, kicker, stitches, vx, vy, vz) {
  const speedMs = Math.hypot(vx, vy, vz);
  const speedKmh = Math.round(Math.max(68, Math.min(134, speedMs * 3.6)));
  state.lastShot = {
    side: kicker.side,
    scorer: kicker.name,
    stitches,
    speedKmh,
    peakHeightM: Math.max(0.25, state.ball.z),
    t: state.t,
    points: [{ x: kicker.x, y: kicker.y, z: 0.14 }],
  };
}

/** Appends live ball samples while a shot is airborne so the true rising arc is preserved. */
export function sampleShotTelemetry(state) {
  const s = state.lastShot;
  const b = state.ball;
  if (!s || state.t - s.t > 2.4) return;
  if (b.owner && state.phase !== 'goal') return;
  const last = s.points[s.points.length - 1];
  if (!last || Math.hypot(b.x - last.x, b.y - last.y, b.z - last.z) > 0.7) {
    s.points.push({ x: b.x, y: b.y, z: b.z });
    if (b.z > s.peakHeightM) s.peakHeightM = b.z;
    if (s.points.length > 44) s.points.shift();
  }
}

/** Live crowd noise in decibels (68 dB baseline, rising to 108 dB on a loaded goal eruption). */
export function crowdDecibels(state) {
  const c = state.crowd;
  const joy = Math.max(c.joy[0] ?? 0, c.joy[1] ?? 0);
  const stitches = state.thread?.stitches ?? 0;
  const derby = state.derby ? 4 : 0;
  const base = 68 + derby + (c.roar ?? 0.25) * 16 + stitches * 1.8 + joy * 22;
  return Math.round(Math.min(112, Math.max(64, base)));
}

/** Draws the glowing rising shot arc, its dark ground shadow, and compact height/speed pill. */
export function drawRisingShotArc(ctx, cam, state) {
  const s = state.lastShot;
  if (!s || s.points.length < 3) return;
  const age = state.t - s.t;
  if (age > 4.2 && state.phase !== 'goal') return;
  const col = THREAD_COLOURS[s.side] ?? '#ffd23a';
  ctx.save();
  // Dashed turf shadow beneath the rising ball so elevation reads instantaneously.
  ctx.strokeStyle = 'rgba(0,0,0,0.42)';
  ctx.lineWidth = 2.6;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  s.points.forEach((pt, i) => {
    const p = project(cam, pt.x, pt.y, 0.02);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.stroke();
  ctx.setLineDash([]);

  // Outer golden glow + crisp white core along the true 3D rising trajectory.
  ctx.lineCap = 'round';
  ctx.strokeStyle = col;
  ctx.globalAlpha = 0.42;
  ctx.lineWidth = 9;
  ctx.beginPath();
  s.points.forEach((pt, i) => {
    const p = project(cam, pt.x, pt.y, pt.z + 0.14);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.stroke();

  ctx.strokeStyle = '#ffffff';
  ctx.globalAlpha = 0.94;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  s.points.forEach((pt, i) => {
    const p = project(cam, pt.x, pt.y, pt.z + 0.14);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.stroke();

  // Compact physics callout badge floating right above the apex of the rising arc.
  let apex = s.points[Math.floor(s.points.length * 0.58)];
  for (const pt of s.points) if (pt.z > apex.z) apex = pt;
  const ap = project(cam, apex.x, apex.y, apex.z + 0.35);
  const riseM = Math.max(0.8, s.peakHeightM).toFixed(1);
  const stCount = Math.max(s.stitches ?? 0, state.banner?.stitches ?? 0, state.shotThread?.stitches ?? 0);
  const tag = stCount > 0
    ? `${stCount}-STITCH LOAD · ${s.speedKmh} km/h · ${riseM} m OFF THE GRASS`
    : `${s.speedKmh} km/h · ${riseM} m OFF THE GRASS`;
  ctx.globalAlpha = 1;
  ctx.font = '900 12px "Trebuchet MS", sans-serif';
  const tw = ctx.measureText(tag).width + 18;
  const tx = Math.max(16, Math.min(1008 - tw, ap.x - tw / 2));
  const ty = Math.max(170, ap.y - 42);
  ctx.fillStyle = 'rgba(10,15,28,0.94)';
  ctx.beginPath();
  ctx.roundRect(tx, ty, tw, 23, 4);
  ctx.fill();
  ctx.strokeStyle = col;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = '#ffd23a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tag, tx + tw / 2, ty + 11.8);
  ctx.restore();
}

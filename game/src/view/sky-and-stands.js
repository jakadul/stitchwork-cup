// The ground around the pitch: the sky, the main stand across the far touchline (roof, floodlights,
// tiers of seats), the advertising boards, and the low end stands behind each goal.
import { project, VIEW_W } from './broadcast-camera.js';
import { PITCH } from '../pitch/pitch-geometry.js';

const BOARDS = ['STITCHWORK CUP', 'KELPMOUTH TEA', 'LOOM & SONS', 'GULL AIR', 'BOBBIN BANK', 'THREAD FM', 'SALTYARD ALES', 'NEEDLE POINT'];

export function drawSky(ctx, stadium, weather) {
  const [top, mid, low] = stadium.sky;
  const g = ctx.createLinearGradient(0, 0, 0, 260);
  g.addColorStop(0, top);
  g.addColorStop(0.6, mid);
  g.addColorStop(1, low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, 260);
  if (weather.dusk > 0) {
    ctx.fillStyle = `rgba(20,16,48,${weather.dusk * 0.55})`;
    ctx.fillRect(0, 0, VIEW_W, 260);
  }
}

function quad(ctx, cam, pts, fill) {
  ctx.beginPath();
  pts.forEach(([x, y, z], i) => {
    const p = project(cam, x, y, z);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

/** The main stand's concrete, roof and floodlight pylons (the crowd is drawn on top by crowd-draw). */
export function drawMainStand(ctx, cam, stadium, t) {
  const x0 = -40;
  const x1 = PITCH.length + 40;
  // Back wall up to the roof line.
  quad(ctx, cam, [[x0, 74, 0], [x1, 74, 0], [x1, 104, 26], [x0, 104, 26]], stadium.seats);
  // Roof.
  quad(ctx, cam, [[x0, 100, 25], [x1, 100, 25], [x1, 108, 31], [x0, 108, 31]], stadium.roof);
  quad(ctx, cam, [[x0, 99.5, 24.2], [x1, 99.5, 24.2], [x1, 100, 25], [x0, 100, 25]], '#d9d4c7');
  // Floodlight pylons with lamp banks.
  for (const lx of [-14, 30, 75, PITCH.length + 14]) {
    const base = project(cam, lx, 106, 0);
    const top = project(cam, lx, 106, 40);
    ctx.strokeStyle = '#2a2a33';
    ctx.lineWidth = Math.max(2, base.s * 0.5);
    ctx.beginPath();
    ctx.moveTo(base.x, base.y);
    ctx.lineTo(top.x, top.y);
    ctx.stroke();
    const w = top.s * 5;
    ctx.fillStyle = '#30303a';
    ctx.fillRect(top.x - w / 2, top.y - w * 0.35, w, w * 0.45);
    ctx.fillStyle = `rgba(255,250,214,${0.75 + 0.2 * Math.sin(t * 3 + lx)})`;
    for (let i = 0; i < 4; i++) ctx.fillRect(top.x - w / 2 + 2 + (i * (w - 4)) / 4, top.y - w * 0.3, (w - 4) / 4 - 2, w * 0.32);
  }
}

/** The boards along the far touchline in refined dark stadium tones so kits and thread pop cleanly. */
export function drawBoards(ctx, cam, homeClub) {
  const n = 18;
  const span = (PITCH.length + 30) / n;
  for (let i = 0; i < n; i++) {
    const xa = -15 + i * span;
    const xb = xa + span - 0.3;
    const fill = i % 2 === 0 ? '#111a2e' : '#1d2b44';
    quad(ctx, cam, [[xa, 71, 0], [xb, 71, 0], [xb, 71, 1], [xa, 71, 1]], fill);
    const accent = i % 3 === 0 ? homeClub.shirt : '#ffd23a';
    quad(ctx, cam, [[xa, 71, 0.9], [xb, 71, 0.9], [xb, 71, 1.02], [xa, 71, 1.02]], accent);
    const c = project(cam, (xa + xb) / 2, 71, 0.48);
    const fs = c.s * 0.62;
    if (fs >= 5.2) {
      ctx.fillStyle = i % 2 === 0 ? '#f0d88b' : '#d6e1f2';
      ctx.font = `700 ${fs.toFixed(1)}px "Trebuchet MS", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(BOARDS[i % BOARDS.length], c.x, c.y);
    }
  }
}

/** The low stands behind each goal. */
export function drawEndStands(ctx, cam, stadium) {
  for (const [xa, xb] of [[-26, -7], [PITCH.length + 7, PITCH.length + 26]]) {
    const near = xa < 0 ? xb : xa;
    const far = xa < 0 ? xa : xb;
    quad(ctx, cam, [[near, -6, 0], [near, 74, 0], [far, 74, 12], [far, -6, 12]], stadium.seats);
    quad(ctx, cam, [[far, -6, 12], [far, 74, 12], [far, 74, 15], [far, -6, 15]], stadium.roof);
  }
}

// Full three-sided architectural stadium bowl: golden/floodlit sky, tiered far main stand with
// concourse band, roof truss, four floodlight pylons, wrapped left and right angled end stands,
// and perimeter LED advertising boards along the touchline and behind both goals.
import { project, VIEW_W } from './broadcast-camera.js';
import { PITCH } from '../pitch/pitch-geometry.js';

const BOARDS = ['STITCHWORK CUP', 'KELPMOUTH TEA', 'LOOM & SONS', 'GULL AIR', 'BOBBIN BANK', 'THREAD FM', 'SALTYARD ALES', 'NEEDLE POINT'];

export function drawSky(ctx, stadium, weather) {
  const [top, mid, low] = stadium.sky;
  const g = ctx.createLinearGradient(0, 0, 0, 290);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, 290);
  if (weather.dusk > 0) {
    const duskG = ctx.createLinearGradient(0, 0, 0, 210);
    duskG.addColorStop(0, `rgba(10,16,44,${weather.dusk * 0.86})`);
    duskG.addColorStop(0.5, `rgba(34,42,84,${weather.dusk * 0.56})`);
    duskG.addColorStop(0.84, `rgba(210,118,74,${weather.dusk * 0.34})`);
    duskG.addColorStop(1, `rgba(255,176,102,${weather.dusk * 0.24})`);
    ctx.fillStyle = duskG;
    ctx.fillRect(0, 0, VIEW_W, 210);
  }
  // Subtle stadium silhouette skyline behind the roof.
  ctx.fillStyle = 'rgba(10,16,32,0.38)';
  ctx.fillRect(0, 118, VIEW_W, 180);
}

function quad(ctx, cam, pts, fill, stroke = null) {
  ctx.beginPath();
  pts.forEach(([x, y, z], i) => {
    const p = project(cam, x, y, z);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

/** The far main stand: lower bowl, dark concourse band, upper tier, cantilevered roof, and 4 towers. */
export function drawMainStand(ctx, cam, stadium, t) {
  const x0 = -36;
  const x1 = PITCH.length + 36;
  // Lower concrete wall & seating tier.
  quad(ctx, cam, [[x0, 72.5, 0], [x1, 72.5, 0], [x1, 72.5, 1.4], [x0, 72.5, 1.4]], '#162033');
  quad(ctx, cam, [[x0, 72.5, 1.4], [x1, 72.5, 1.4], [x1, 90, 14], [x0, 90, 14]], stadium.seats);
  // Concourse & glowing ribbon tier divider.
  quad(ctx, cam, [[x0, 90, 14], [x1, 90, 14], [x1, 91.5, 15.8], [x0, 91.5, 15.8]], '#10182b');
  quad(ctx, cam, [[x0, 90.2, 14.2], [x1, 90.2, 14.2], [x1, 90.8, 14.9], [x0, 90.8, 14.9]], 'rgba(255,210,58,0.42)');
  // Upper seating tier.
  quad(ctx, cam, [[x0, 91.5, 15.8], [x1, 91.5, 15.8], [x1, 108, 29], [x0, 108, 29]], '#1f2b44');
  // Cantilevered roof fascia.
  quad(ctx, cam, [[x0, 104, 28.5], [x1, 104, 28.5], [x1, 113, 35], [x0, 113, 35]], stadium.roof);
  quad(ctx, cam, [[x0, 103.5, 27.6], [x1, 103.5, 27.6], [x1, 104, 28.6], [x0, 104, 28.6]], '#e4dfcf');
  // Four tall floodlight towers with glowing lamp banks.
  for (const lx of [-10, 26, 79, PITCH.length + 10]) {
    const base = project(cam, lx, 110, 0);
    const top = project(cam, lx, 110, 44);
    ctx.strokeStyle = '#252c3d';
    ctx.lineWidth = Math.max(2.5, base.s * 0.55);
    ctx.beginPath();
    ctx.moveTo(base.x, base.y);
    ctx.lineTo(top.x, top.y);
    ctx.stroke();
    const w = Math.max(24, top.s * 6.2);
    const h = w * 0.44;
    ctx.fillStyle = '#1b2232';
    ctx.fillRect(top.x - w / 2, top.y - h * 0.6, w, h);
    ctx.strokeStyle = 'rgba(220,235,255,0.4)';
    ctx.lineWidth = 1;
    ctx.strokeRect(top.x - w / 2, top.y - h * 0.6, w, h);
    const glow = 0.82 + 0.14 * Math.sin(t * 2.6 + lx);
    ctx.fillStyle = `rgba(255,250,224,${glow})`;
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(top.x - w / 2 + 2.5 + (i * (w - 5)) / 5, top.y - h * 0.48, (w - 5) / 5 - 2, h * 0.72);
    }
  }
}

/** Perimeter LED boards along the far touchline AND behind both goal lines. */
export function drawBoards(ctx, cam, homeClub) {
  const n = 16;
  const span = (PITCH.length + 12) / n;
  for (let i = 0; i < n; i++) {
    const xa = -6 + i * span;
    const xb = xa + span - 0.25;
    const fill = i % 2 === 0 ? '#111a2e' : '#1b2b47';
    quad(ctx, cam, [[xa, 70.8, 0], [xb, 70.8, 0], [xb, 70.8, 1.15], [xa, 70.8, 1.15]], fill);
    const accent = i % 3 === 0 ? homeClub.shirt : '#ffd23a';
    quad(ctx, cam, [[xa, 70.8, 1.02], [xb, 70.8, 1.02], [xb, 70.8, 1.18], [xa, 70.8, 1.18]], accent);
    const c = project(cam, (xa + xb) / 2, 70.8, 0.54);
    const fs = c.s * 0.64;
    if (fs >= 4.2) {
      ctx.fillStyle = i % 2 === 0 ? '#f5de93' : '#dce7f7';
      ctx.font = `800 ${fs.toFixed(1)}px "Trebuchet MS", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(BOARDS[i % BOARDS.length], c.x, c.y);
    }
  }
  // End-line boards behind both goals framing the stadium bowl cleanly.
  for (const bx of [-5.8, PITCH.length + 5.8]) {
    const segs = 7;
    const dy = 74 / segs;
    for (let j = 0; j < segs; j++) {
      const ya = -3 + j * dy;
      const yb = ya + dy - 0.3;
      const fill = j % 2 === 0 ? '#111a2e' : '#1b2b47';
      quad(ctx, cam, [[bx, ya, 0], [bx, yb, 0], [bx, yb, 1.15], [bx, ya, 1.15]], fill);
      quad(ctx, cam, [[bx, ya, 1.0], [bx, yb, 1.0], [bx, yb, 1.18], [bx, ya, 1.18]], j % 2 === 0 ? '#ffd23a' : homeClub.shirt);
    }
  }
}

/** Tall wrapped angled end stands behind both goals so the entire pitch sits inside a 3-sided bowl. */
export function drawEndStands(ctx, cam, stadium) {
  const stands = [
    { near: -6.2, mid: -18, far: -30 },
    { near: PITCH.length + 6.2, mid: PITCH.length + 18, far: PITCH.length + 30 },
  ];
  for (const st of stands) {
    // Front kick-wall along goal line apron.
    quad(ctx, cam, [[st.near, -8, 0], [st.near, 73, 0], [st.near, 73, 1.4], [st.near, -8, 1.4]], '#151f33');
    // Sloped lower seating bowl.
    quad(ctx, cam, [[st.near, -8, 1.4], [st.near, 73, 1.4], [st.mid, 78, 12], [st.mid, -10, 12]], stadium.seats);
    // Mid-tier walkway fascia with subtle gold accent.
    quad(ctx, cam, [[st.mid, -10, 12], [st.mid, 78, 12], [st.mid + (st.far > st.mid ? 1.1 : -1.1), 79, 13.4], [st.mid + (st.far > st.mid ? 1.1 : -1.1), -10.5, 13.4]], '#10182b');
    // Upper sloped seating tier.
    quad(ctx, cam, [[st.mid, -10, 13.4], [st.mid, 78, 13.4], [st.far, 84, 24], [st.far, -12, 24]], '#1f2b44');
    // Roof overhang & fascia strip.
    quad(ctx, cam, [[st.far, -12, 24], [st.far, 84, 24], [st.far + (st.far > st.mid ? 4 : -4), 86, 27.5], [st.far + (st.far > st.mid ? 4 : -4), -13, 27.5]], stadium.roof);
    quad(ctx, cam, [[st.far, -12, 23.4], [st.far, 84, 23.4], [st.far, 84, 24.3], [st.far, -12, 24.3]], '#dcd6c6');
  }
}

// The grass and its markings: luminous mown emerald stripes, touchlines and goal lines, halfway
// line and centre circle, both penalty areas with six-yard boxes, spots, arcs, and corner arcs.
import { project } from './broadcast-camera.js';
import { PITCH } from '../pitch/pitch-geometry.js';

function poly(ctx, cam, pts) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => {
    const p = project(cam, x, y, 0);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
}

export function drawGrass(ctx, cam, weather) {
  const wet = weather.wet;
  const dusk = weather.dusk ?? 0;
  const shade = (hex, k) => {
    const n = parseInt(hex.slice(1), 16);
    const f = (v) => Math.min(255, Math.round(v * k));
    return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
  };
  // Stadium floodlights keep the pitch vibrant and crystal-clear even during twilight matches.
  const light = 1 - dusk * 0.14;
  // Dark royal turf perimeter apron framing the playing pitch against the stadium bowl.
  poly(ctx, cam, [[-7, -14], [PITCH.length + 7, -14], [PITCH.length + 7, 71.2], [-7, 71.2]]);
  ctx.fillStyle = shade(wet ? '#286c3b' : '#2f7c3f', light);
  ctx.fill();
  // Crisp inner pitch surround.
  poly(ctx, cam, [[-2.5, -2.5], [PITCH.length + 2.5, -2.5], [PITCH.length + 2.5, PITCH.width + 2.5], [-2.5, PITCH.width + 2.5]]);
  ctx.fillStyle = shade(wet ? '#378f47' : '#45a84e', light);
  ctx.fill();
  const stripe = 105 / 14;
  for (let i = 0; i < 14; i++) {
    poly(ctx, cam, [[i * stripe, -1.2], [(i + 1) * stripe, -1.2], [(i + 1) * stripe, PITCH.width + 1.2], [i * stripe, PITCH.width + 1.2]]);
    ctx.fillStyle = shade(i % 2 ? (wet ? '#46a355' : '#5bc25b') : wet ? '#3b954b' : '#4cb451', light);
    ctx.fill();
  }
  if (wet) {
    // Standing water sheen near the goalmouths.
    for (const gx of [4, PITCH.length - 4]) {
      const c = project(cam, gx, 34, 0);
      ctx.fillStyle = 'rgba(200,234,255,0.16)';
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, c.s * 6, c.s * 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function line(ctx, cam, a, b) {
  const pa = project(cam, a[0], a[1], 0);
  const pb = project(cam, b[0], b[1], 0);
  ctx.lineWidth = Math.max(1.55, ((pa.s + pb.s) / 2) * 0.14);
  ctx.beginPath();
  ctx.moveTo(pa.x, pa.y);
  ctx.lineTo(pb.x, pb.y);
  ctx.stroke();
}

function arc(ctx, cam, cx, cy, r, a0, a1) {
  const n = 40;
  ctx.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    const p = project(cam, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
    ctx.lineWidth = Math.max(1.5, p.s * 0.14);
  }
  ctx.stroke();
}

export function drawMarkings(ctx, cam) {
  const L = PITCH.length;
  const W = PITCH.width;
  const cy = PITCH.centreSpot.y;
  ctx.strokeStyle = 'rgba(255,255,255,0.96)';
  line(ctx, cam, [0, 0], [L, 0]);
  line(ctx, cam, [0, W], [L, W]);
  line(ctx, cam, [0, 0], [0, W]);
  line(ctx, cam, [L, 0], [L, W]);
  line(ctx, cam, [L / 2, 0], [L / 2, W]);
  arc(ctx, cam, L / 2, cy, PITCH.centreCircle, 0, Math.PI * 2);
  for (const end of [0, L]) {
    const d = end === 0 ? 1 : -1;
    const bx = end + d * PITCH.boxDepth;
    const by0 = cy - PITCH.boxWidth / 2;
    const by1 = cy + PITCH.boxWidth / 2;
    line(ctx, cam, [end, by0], [bx, by0]);
    line(ctx, cam, [bx, by0], [bx, by1]);
    line(ctx, cam, [bx, by1], [end, by1]);
    const sx = end + d * PITCH.sixDepth;
    const sy0 = cy - PITCH.sixWidth / 2;
    const sy1 = cy + PITCH.sixWidth / 2;
    line(ctx, cam, [end, sy0], [sx, sy0]);
    line(ctx, cam, [sx, sy0], [sx, sy1]);
    line(ctx, cam, [sx, sy1], [end, sy1]);
    const spot = end + d * PITCH.penaltySpot;
    const a = Math.acos((PITCH.boxDepth - PITCH.penaltySpot) / PITCH.arcRadius);
    if (d > 0) arc(ctx, cam, spot, cy, PITCH.arcRadius, -a, a);
    else arc(ctx, cam, spot, cy, PITCH.arcRadius, Math.PI - a, Math.PI + a);
    const ps = project(cam, spot, cy, 0);
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(ps.x, ps.y, Math.max(2, ps.s * 0.25), Math.max(1.2, ps.s * 0.13), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const [x, y, a0] of [[0, 0, 0], [L, 0, Math.PI / 2], [L, W, Math.PI], [0, W, -Math.PI / 2]]) arc(ctx, cam, x, y, 1, a0, a0 + Math.PI / 2);
  const c = project(cam, L / 2, cy, 0);
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.ellipse(c.x, c.y, Math.max(2.4, c.s * 0.28), Math.max(1.4, c.s * 0.14), 0, 0, Math.PI * 2);
  ctx.fill();
}

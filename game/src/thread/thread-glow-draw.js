// Draws the woven thread cleanly on the grass: a taut golden/cyan stitched path that fades from the
// newest stitch back to the first, sewn beads with the newest knot numbered, compact named stitch-link pills (PASS, ONE-TWO, SWITCH, THROUGH, WALL),
// and red broken ends where an opponent snapped a move.
import { project } from '../view/broadcast-camera.js';
import { frayProgress } from './fray-on-hold.js';

export const THREAD_COLOURS = ['#ffd23a', '#7ee8ff'];

function strokePath(ctx, pts, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.stroke();
}

function knot(ctx, p, num, color, big) {
  const r = Math.max(7.2, p.s * (big ? 0.64 : 0.5));
  ctx.fillStyle = 'rgba(10,14,28,0.95)';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, r, r * 0.84, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${Math.round(r * 1.25)}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(num), p.x, p.y + 0.5);
}

function bead(ctx, p, color, alpha) {
  const r = Math.max(2.6, p.s * 0.2);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.strokeStyle = 'rgba(10,14,28,0.85)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, r, r * 0.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawLinkPill(ctx, a, b, link, gap = false) {
  if (!link || !link.label) return;
  const label = gap ? `${link.label} ×2` : link.label;
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  if (dist < 40) return;
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  ctx.font = '900 10px "Trebuchet MS", sans-serif';
  const w = ctx.measureText(label).width + 11;
  const h = 15.5;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 5;
  ctx.shadowOffsetY = 1.5;
  ctx.fillStyle = link.bg ?? '#2f9e44';
  ctx.beginPath();
  ctx.roundRect(mx - w / 2, my - h / 2, w, h, 3.5);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  // A gap stitch (the link that finds the gap in their plan) is sewn twice: gold edge and a x2 tag.
  ctx.strokeStyle = gap ? '#ffd23a' : 'rgba(10,14,28,0.82)';
  ctx.lineWidth = gap ? 1.8 : 1.1;
  ctx.stroke();
  ctx.fillStyle = link.fg ?? '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, mx, my + 0.5);
  ctx.restore();
}

/** The live thread, plus the shot thread while a loaded shot is in the air or replaying in slow-mo. */
export function drawThread(ctx, cam, state, opts = {}) {
  const inReplay = !!(state.replay && !state.replay.done);
  const th = state.shotThread && (inReplay || state.t - state.shotThread.t < 2.5) ? state.shotThread : state.thread;
  if (th.side < 0 || th.nodes.length === 0) return drawSnaps(ctx, cam, state);
  const color = THREAD_COLOURS[th.side];
  const pts = th.nodes.map((n) => project(cam, n.x, n.y, 0.05));
  const end = state.ball;
  pts.push(project(cam, end.x, end.y, th === state.shotThread ? end.z + 0.11 : 0.05));
  const fray = th === state.thread ? frayProgress(th, state.t) : 0;
  const flicker = fray > 0.6 ? 0.5 + 0.5 * Math.sin(state.t * 30) : 1;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // The thread fades back along its length: the newest stitches burn bright, the oldest are a faint
  // trace on the turf, so the move reads at a glance without hiding the play under it.
  const segs = pts.length - 1;
  for (let i = 0; i < segs; i++) {
    const age = segs - 1 - i;
    const a = Math.max(0.45, 1 - age * 0.12) * flicker;
    const seg = [pts[i], pts[i + 1]];
    ctx.globalAlpha = 0.28 * a;
    strokePath(ctx, seg, 9.2, color);
    ctx.globalAlpha = 0.48 * a;
    strokePath(ctx, seg, 5.8, '#0b1220');
    ctx.globalAlpha = 0.98 * a;
    strokePath(ctx, seg, 3.6, color);
    ctx.globalAlpha = 0.86 * a;
    ctx.setLineDash([5, 6]);
    strokePath(ctx, seg, 1.4, '#ffffff');
    ctx.setLineDash([]);
  }
  ctx.globalAlpha = 1;
  // Collision-free link pills: show up to `maxPills` crisp move tags (when 1, skip x2 debug suffix for cleaner broadcast look).
  const maxPills = opts.maxPills ?? (opts.linkPills === false ? 0 : 3);
  const placed = [];
  const playerPts = state.players.filter((p) => !p.sentOff).map((p) => project(cam, p.x, p.y, 1.1));
  const carrierPt = state.ball.owner ? project(cam, state.ball.owner.x, state.ball.owner.y, 0.5) : null;
  const order = maxPills <= 0 ? [] : th.nodes.map((n, i) => i).filter((i) => i > 0).sort((i, j) => (maxPills === 1 ? (th.nodes[i].gap ? 1 : 0) - (th.nodes[j].gap ? 1 : 0) : (th.nodes[j].gap ? 1 : 0) - (th.nodes[i].gap ? 1 : 0)));
  for (const i of order) {
    const n = th.nodes[i];
    if (!n.link || n.link.id === 'PASS' || placed.length >= maxPills) continue;
    const a = pts[i - 1];
    const b = pts[i];
    if (Math.hypot(b.x - a.x, b.y - a.y) < 58) continue;
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    if (mx < 64 || mx > 960 || my < 110 || my > 515) continue;
    if (carrierPt && Math.hypot(carrierPt.x - mx, carrierPt.y - my) < 88) continue;
    if (placed.some((p) => Math.hypot(p.x - mx, p.y - my) < 74)) continue;
    if (playerPts.some((pp) => Math.hypot(pp.x - mx, pp.y - my) < 26)) continue;
    drawLinkPill(ctx, a, b, n.link, n.gap);
    placed.push({ x: mx, y: my });
  }
  // Show numbered knots cleanly along the woven thread (with spacing guard against tight clutter).
  const lastI = th.nodes.length - 1;
  const shownKnots = [];
  for (let i = lastI; i >= 0; i--) {
    const n = th.nodes[i];
    if (n.num <= 0) continue;
    const p = pts[i];
    if (i !== lastI && shownKnots.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 22)) {
      bead(ctx, p, color, Math.max(0.45, 1 - (lastI - i) * 0.14));
      continue;
    }
    knot(ctx, p, n.num, color, i === lastI);
    shownKnots.push(p);
  }
  ctx.restore();
  drawSnaps(ctx, cam, state);
}

function drawSnaps(ctx, cam, state) {
  for (const s of state.snaps) {
    const age = state.t - s.t;
    if (age > 2.4 || !s.nodes || s.nodes.length < 1) continue;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - age / 2.4);
    const pts = s.nodes.map((n) => project(cam, n.x, n.y, 0.05));
    const c = project(cam, s.x ?? s.nodes[s.nodes.length - 1].x, s.y ?? s.nodes[s.nodes.length - 1].y, 0.05);
    pts.push(c);
    ctx.setLineDash([4, 6]);
    strokePath(ctx, pts, 3.2, '#ff4d4d');
    ctx.setLineDash([]);
    const tag = `THREAD SNAPPED ×${s.stitches}`;
    ctx.font = '900 12px "Trebuchet MS", sans-serif';
    const w = ctx.measureText(tag).width + 14;
    const py = c.y - 30 - age * 8;
    ctx.fillStyle = 'rgba(205,36,36,0.94)';
    ctx.beginPath();
    ctx.roundRect(c.x - w / 2, py - 11, w, 20, 4);
    ctx.fill();
    ctx.strokeStyle = '#ffd23a';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tag, c.x, py - 0.5);
    ctx.restore();
  }
}

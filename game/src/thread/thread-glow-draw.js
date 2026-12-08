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
  const r = Math.max(5.5, p.s * (big ? 0.56 : 0.42));
  ctx.fillStyle = 'rgba(10,14,28,0.92)';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, r, r * 0.82, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.font = `900 ${Math.round(r * 1.2)}px "Trebuchet MS", sans-serif`;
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

function drawLinkPill(ctx, a, b, link, counter = false) {
  if (!link || !link.label) return;
  const label = counter ? `${link.label} ×2` : link.label;
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  if (dist < 42) return;
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  ctx.font = '900 9.5px "Trebuchet MS", sans-serif';
  const w = ctx.measureText(label).width + 10;
  const h = 15;
  ctx.fillStyle = link.bg ?? '#2f9e44';
  ctx.beginPath();
  ctx.roundRect(mx - w / 2, my - h / 2, w, h, 3);
  ctx.fill();
  // A counter-stitch (the link that unpicks their plan) is sewn twice: gold edge and a x2 tag.
  ctx.strokeStyle = counter ? '#ffd23a' : 'rgba(10,14,28,0.85)';
  ctx.lineWidth = counter ? 2 : 1.2;
  ctx.stroke();
  ctx.fillStyle = link.fg ?? '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, mx, my + 0.5);
}

/** The live thread, plus the shot thread while a loaded shot is in the air. */
export function drawThread(ctx, cam, state) {
  const th = state.shotThread && state.t - state.shotThread.t < 2.5 ? state.shotThread : state.thread;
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
    const a = Math.max(0.3, 1 - age * 0.16) * flicker;
    const seg = [pts[i], pts[i + 1]];
    ctx.globalAlpha = 0.32 * a;
    strokePath(ctx, seg, 4.4, '#0b1220');
    ctx.globalAlpha = 0.95 * a;
    strokePath(ctx, seg, 2.3, color);
    ctx.globalAlpha = 0.8 * a;
    ctx.setLineDash([4, 6]);
    strokePath(ctx, seg, 1, '#ffffff');
    ctx.setLineDash([]);
  }
  ctx.globalAlpha = 1;
  // Collision-free link pills: show at most 2 well-spaced tags clear of players so play stays crisp.
  const placed = [];
  const playerPts = state.players.filter((p) => !p.sentOff).map((p) => project(cam, p.x, p.y, 1.1));
  const order = th.nodes.map((n, i) => i).filter((i) => i > 0).sort((i, j) => (th.nodes[j].counter ? 1 : 0) - (th.nodes[i].counter ? 1 : 0));
  for (const i of order) {
    const n = th.nodes[i];
    if (!n.link || n.link.id === 'PASS' || placed.length >= 2) continue;
    const a = pts[i - 1];
    const b = pts[i];
    if (Math.hypot(b.x - a.x, b.y - a.y) < 76) continue;
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    if (placed.some((p) => Math.hypot(p.x - mx, p.y - my) < 92)) continue;
    if (playerPts.some((pp) => Math.hypot(pp.x - mx, pp.y - my) < 28)) continue;
    drawLinkPill(ctx, a, b, n.link, n.counter);
    placed.push({ x: mx, y: my });
  }
  // Only the newest knot carries its number; earlier knots are small sewn beads.
  const lastI = th.nodes.length - 1;
  th.nodes.forEach((n, i) => {
    if (n.num <= 0) return;
    if (i === lastI) knot(ctx, pts[i], n.num, color, true);
    else bead(ctx, pts[i], color, Math.max(0.35, 1 - (lastI - i) * 0.16));
  });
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

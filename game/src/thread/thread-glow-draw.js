// Draws the thread on the grass: a glowing line from knot to knot in the passing side's thread colour,
// numbered knots where each pass was received, the live end trailing to the ball, a flicker as a held
// ball frays it, and broken red ends where an opponent snapped one.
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
  const r = Math.max(5.5, p.s * (big ? 0.56 : 0.44));
  ctx.fillStyle = 'rgba(10,14,30,0.82)';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, r, r * 0.78, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.font = `800 ${Math.round(r * 1.15)}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(num), p.x, p.y + 0.5);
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
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalAlpha = 0.24 * flicker;
  strokePath(ctx, pts, 9, color);
  ctx.globalAlpha = 0.8 * flicker;
  strokePath(ctx, pts, 3, color);
  ctx.globalAlpha = 0.9;
  ctx.setLineDash([4, 6]);
  strokePath(ctx, pts, 1.2, '#ffffff');
  ctx.setLineDash([]);
  th.nodes.forEach((n, i) => {
    if (n.num > 0) knot(ctx, pts[i], n.num, color, i === th.nodes.length - 1);
  });
  ctx.globalAlpha = 1;
  ctx.lineCap = 'butt';
  drawSnaps(ctx, cam, state);
}

function drawSnaps(ctx, cam, state) {
  for (const s of state.snaps) {
    const age = state.t - s.t;
    if (age > 2.2 || !s.nodes || s.nodes.length < 1) continue;
    ctx.globalAlpha = Math.max(0, 1 - age / 2.2);
    const pts = s.nodes.map((n) => project(cam, n.x, n.y, 0.05));
    const c = project(cam, s.x ?? s.nodes[s.nodes.length - 1].x, s.y ?? s.nodes[s.nodes.length - 1].y, 0.05);
    pts.push(c);
    ctx.setLineDash([3, 7]);
    strokePath(ctx, pts, 3, '#ff4d4d');
    ctx.setLineDash([]);
    ctx.fillStyle = '#ff4d4d';
    ctx.font = '800 15px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`SNAP ×${s.stitches}`, c.x, c.y - 26 - age * 10);
    ctx.globalAlpha = 1;
  }
}

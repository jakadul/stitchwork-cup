// The radar, bottom right: the whole pitch from above with both sides as dots, the ball, and the live
// thread, so the shape of a move is readable even when the camera shows only part of it; above it, each
// side's formation and instructions.
import { PITCH } from '../pitch/pitch-geometry.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';
import { tacticFor } from '../ai/team-tactics.js';
import { text } from './hud-text.js';

export function drawRadar(ctx, state) {
  const w = 168;
  const h = 108;
  const x = 1024 - w - 16;
  const y = 640 - h - 14;
  ctx.fillStyle = 'rgba(20,60,30,0.85)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  const sx = (px) => x + (px / PITCH.length) * w;
  const sy = (py) => y + h - (py / PITCH.width) * h;
  ctx.beginPath();
  ctx.moveTo(sx(52.5), y);
  ctx.lineTo(sx(52.5), y + h);
  ctx.stroke();
  ctx.strokeRect(x, sy(54.16), (16.5 / PITCH.length) * w, (40.32 / PITCH.width) * h);
  ctx.strokeRect(x + w - (16.5 / PITCH.length) * w, sy(54.16), (16.5 / PITCH.length) * w, (40.32 / PITCH.width) * h);
  const th = state.thread;
  if (th.side >= 0 && th.nodes.length) {
    ctx.strokeStyle = THREAD_COLOURS[th.side];
    ctx.lineWidth = 2;
    ctx.beginPath();
    th.nodes.forEach((n, i) => (i ? ctx.lineTo(sx(n.x), sy(n.y)) : ctx.moveTo(sx(n.x), sy(n.y))));
    ctx.lineTo(sx(state.ball.x), sy(state.ball.y));
    ctx.stroke();
  }
  for (const team of state.teams) {
    ctx.fillStyle = team.kit.shirt;
    for (const p of team.players) {
      ctx.beginPath();
      ctx.arc(sx(p.x), sy(p.y), p === state.selected ? 4 : 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = p === state.selected ? '#ffd23a' : 'rgba(0,0,0,0.6)';
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(sx(state.ball.x), sy(state.ball.y), 2.5, 0, Math.PI * 2);
  ctx.fill();
  drawShapeLabel(ctx, state, x + w, y);
}

/** Above the radar: each side's formation and instructions, "KEL 4-3-3 WEAVE v GUL 4-4-2 HIGH PRESS". */
function drawShapeLabel(ctx, state, right, top) {
  const line = state.teams.map((t, i) => `${t.club.short} ${t.club.formation} ${tacticFor(state, i).name}`).join('  v  ');
  ctx.font = '900 10px "Trebuchet MS", sans-serif';
  const w = ctx.measureText(line).width + 16;
  ctx.fillStyle = 'rgba(12,16,32,0.88)';
  ctx.fillRect(right - w, top - 20, w, 18);
  text(ctx, line, right - w / 2, top - 11, 10, '#ffd23a', 'center', 900);
}

// Top-right tactical radar: positioned cleanly over the upper-right stadium roof so ZERO pixels
// of the playing pitch or bottom dock are obstructed, paired with live possession, shots & xG.
import { PITCH } from '../pitch/pitch-geometry.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';
import { possessionShare } from '../thread/thread-ledger.js';
import { sideXg } from '../stats/expected-goals.js';
import { text } from './hud-text.js';

export function drawRadar(ctx, state) {
  const w = 180;
  const h = 68;
  const x = 1024 - w - 12;
  const y = 8;
  ctx.fillStyle = 'rgba(18,64,34,0.92)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 1.2;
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
      ctx.arc(sx(p.x), sy(p.y), p === state.selected ? 3.8 : 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = p === state.selected ? '#ffd23a' : 'rgba(0,0,0,0.65)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(sx(state.ball.x), sy(state.ball.y), 2.4, 0, Math.PI * 2);
  ctx.fill();

  // Compact stat strip immediately under the radar.
  const pos = Math.round(possessionShare(state.ledger) * 100);
  const s0 = state.ledger[0].shots;
  const s1 = state.ledger[1].shots;
  const xg0 = sideXg(state, 0).thread.toFixed(1);
  const xg1 = sideXg(state, 1).thread.toFixed(1);
  ctx.fillStyle = 'rgba(9,14,28,0.92)';
  ctx.fillRect(x, y + h, w, 17);
  text(ctx, `BALL ${pos}% · SH ${s0}-${s1} · xG ${xg0}-${xg1}`, x + w / 2, y + h + 8.5, 9, '#ffd23a', 'center', 900);
}

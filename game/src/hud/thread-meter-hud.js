// Compact top-left Stitch Move card: shows the live pass-thread stitch links (PASS, ONE-TWO,
// SWITCH, THROUGH, WALL), active named team move, and shot multiplier without crowding the pitch.
import { panel, text } from './hud-text.js';
import { stitchesFor } from '../thread/pass-thread-loom.js';
import { shotLoad } from '../thread/stitch-shot-charge.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';

export function drawThreadMeter(ctx, state) {
  const th = state.phase === 'goal' && state.shotThread && state.shotThread.stitches > 0 ? state.shotThread : state.thread;
  const side = th.side >= 0 ? th.side : Math.max(0, state.humanSide);
  const s = stitchesFor(th, side);
  const color = THREAD_COLOURS[side];
  const x = 12;
  const y = 8;
  const w = 248;
  const h = 68;
  panel(ctx, x, y, w, h, 'rgba(9,14,28,0.95)', s >= 3 ? color : 'rgba(255,255,255,0.18)');

  const load = shotLoad(s);
  const move = state.activeMove && state.activeMove.side === side && state.t - state.activeMove.t < 7 ? state.activeMove : null;
  text(ctx, `${state.teams[side].club.short} WEAVE · ${s} PASS${s === 1 ? '' : 'ES'}`, x + 10, y + 12, 10, color, 'left', 900);
  text(ctx, s === 0 ? 'PASS TO LOAD' : `SHOT ${load.label}`, x + w - 10, y + 12, 11.5, s === 0 ? '#aeb8cc' : '#ffffff', 'right', 900);

  // Colored stitch-link chain chips along row 2.
  const links = th.nodes.slice(1).map((n) => n.link).filter(Boolean).slice(-4);
  if (links.length) {
    let lx = x + 10;
    for (const lk of links) {
      ctx.font = '900 8.5px "Trebuchet MS", sans-serif';
      const cw = Math.min(54, ctx.measureText(lk.label).width + 10);
      if (lx + cw > x + w - 8) break;
      ctx.fillStyle = lk.bg ?? '#2f9e44';
      ctx.beginPath();
      ctx.roundRect(lx, y + 23, cw, 16, 3);
      ctx.fill();
      text(ctx, lk.label, lx + cw / 2, y + 31.5, 8.5, lk.fg ?? '#ffffff', 'center', 900);
      lx += cw + 4;
    }
  } else {
    text(ctx, 'EVERY PASS LOADS THE SHOT', x + 10, y + 31, 9.5, '#c7d3e8', 'left', 800);
  }

  // Bottom bar: active Named Move callout or tactical rule hint.
  ctx.fillStyle = move ? 'rgba(255,210,58,0.16)' : 'rgba(255,255,255,0.06)';
  ctx.fillRect(x + 1, y + 45, w - 2, 22);
  const footer = move
    ? `★ ${move.name} · ${move.bonus}`
    : s >= 3
      ? 'NAMED MOVE READY · RIGHT-CLICK SHOOT'
      : 'PASS · ONE-TWO · SWITCH · THROUGH · WALL';
  let sz = 9.5;
  ctx.font = `900 ${sz}px "Trebuchet MS", sans-serif`;
  if (ctx.measureText(footer).width > w - 14) sz = 8.6;
  text(ctx, footer, x + w / 2, y + 56, sz, move ? '#ffd23a' : '#dce6f5', 'center', 900);
}

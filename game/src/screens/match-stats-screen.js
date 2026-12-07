// The STATS page of the full-time report: a bar for every count, side by side, the momentum wave
// across the ninety minutes, and a line on what the thread added to the chances.
import { panel, text } from '../hud/hud-text.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';
import { statRows, xgCaption } from '../stats/match-stats.js';
import { momentumLine, SLICE_MINUTES } from '../stats/momentum-wave.js';

function bar(ctx, cx, y, va, vb, w) {
  const a = Number(va) || 0;
  const b = Number(vb) || 0;
  const total = a + b;
  const share = total > 0 ? a / total : 0.5;
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(cx - w / 2, y, w, 6);
  ctx.fillStyle = THREAD_COLOURS[0];
  ctx.fillRect(cx - w / 2, y, w * share, 6);
  ctx.fillStyle = THREAD_COLOURS[1];
  ctx.fillRect(cx - w / 2 + w * share, y, w * (1 - share), 6);
}

function drawWave(ctx, state, x, y, w, h) {
  panel(ctx, x, y, w, h, 'rgba(12,18,38,0.9)');
  text(ctx, 'MOMENTUM', x + 12, y + 14, 11, '#9fb0cc', 'left', 900);
  const mid = y + h / 2 + 6;
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(x + 10, mid, w - 20, 1);
  const line = momentumLine(state);
  const step = (w - 20) / line.length;
  line.forEach((s, i) => {
    const bh = Math.abs(s.v) * (h / 2 - 12);
    ctx.fillStyle = s.v >= 0 ? THREAD_COLOURS[0] : THREAD_COLOURS[1];
    ctx.fillRect(x + 10 + i * step + 1, s.v >= 0 ? mid - bh : mid + 1, step - 2, bh);
  });
  for (const g of state.goals) {
    const gx = x + 10 + (Math.min(89, g.minute) / SLICE_MINUTES) * step;
    text(ctx, '●', gx, g.side === 0 ? y + 24 : y + h - 8, 11, THREAD_COLOURS[g.side], 'center', 900);
  }
  text(ctx, "0'", x + 10, y + h - 8, 10, '#9fb0cc', 'left', 800);
  text(ctx, "90'", x + w - 10, y + h - 8, 10, '#9fb0cc', 'right', 800);
}

export function drawMatchStats(ctx, state) {
  const [a, b] = state.teams;
  text(ctx, a.club.name.toUpperCase(), 236, 104, 16, THREAD_COLOURS[0], 'left', 900);
  text(ctx, b.club.name.toUpperCase(), 788, 104, 16, THREAD_COLOURS[1], 'right', 900);
  const rows = statRows(state);
  panel(ctx, 212, 116, 600, rows.length * 25 + 12, 'rgba(12,18,38,0.9)');
  rows.forEach(([label, va, vb, kind], i) => {
    const y = 136 + i * 25;
    text(ctx, String(va), 236, y, 15, THREAD_COLOURS[0], 'left', 900);
    text(ctx, label, 512, y - 3, 11, '#dfe6f3', 'center', 900);
    text(ctx, String(vb), 788, y, 15, THREAD_COLOURS[1], 'right', 900);
    if (kind !== 'text') bar(ctx, 512, y + 6, va, vb, 300);
  });
  drawWave(ctx, state, 112, 458, 800, 96);
  const side = state.humanSide >= 0 ? state.humanSide : 0;
  text(ctx, xgCaption(state, side), 512, 572, 13, '#ffe9a6', 'center', 800);
}

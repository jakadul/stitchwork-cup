// Live momentum tug-of-war indicator: reads the match's possession and recent stitch pressure to
// show which side holds territorial grip right now, rendered as a clean broadcast bar.
import { panel, text } from './hud-text.js';
import { possessionShare } from '../thread/thread-ledger.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';

/** Computes a smoothed 0..1 momentum share favouring side 0 based on possession, stitches & morale. */
export function liveMomentum(state) {
  const pos = possessionShare(state.ledger);
  const s0 = state.ledger[0].stitches + state.ledger[0].shots * 2 + state.teams[0].morale * 0.25;
  const s1 = state.ledger[1].stitches + state.ledger[1].shots * 2 + state.teams[1].morale * 0.25;
  const stitchEdge = s0 + s1 > 0 ? s0 / (s0 + s1) : 0.5;
  const liveBonus = state.thread.side === 0 ? state.thread.stitches * 0.025 : state.thread.side === 1 ? -state.thread.stitches * 0.025 : 0;
  return Math.max(0.18, Math.min(0.82, pos * 0.45 + stitchEdge * 0.55 + liveBonus));
}

/** Compact broadcast momentum bar rendered cleanly next to the live commentary pill. */
export function drawMomentumStrip(ctx, state, x = 840, y = 472) {
  const w = 168;
  const share = liveMomentum(state);
  const pct = Math.round(share * 100);
  panel(ctx, x, y, w, 24, 'rgba(10,15,30,0.86)', 'rgba(255,255,255,0.16)');
  text(ctx, 'MOMENTUM', x + 8, y + 9, 8.5, '#9fb0cc', 'left', 900);
  text(ctx, `${state.teams[0].club.short} ${pct}%`, x + w - 8, y + 9, 8.5, '#ffd23a', 'right', 900);
  const bx = x + 8;
  const by = y + 16;
  const bw = w - 16;
  ctx.fillStyle = THREAD_COLOURS[1];
  ctx.fillRect(bx, by, bw, 4);
  ctx.fillStyle = THREAD_COLOURS[0];
  ctx.fillRect(bx, by, bw * share, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(bx + bw * share - 1, by - 1, 2, 6);
}

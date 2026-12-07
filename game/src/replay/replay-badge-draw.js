// The replay dressing: a REPLAY badge in the corner, letterbox bars, and the scorer's line underneath.
import { panel, text } from '../hud/hud-text.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';

export function drawReplayBadge(ctx, state) {
  const r = state.replay;
  if (!r || r.done) return;
  ctx.fillStyle = 'rgba(0,0,0,0.85)';
  ctx.fillRect(0, 0, 1024, 34);
  ctx.fillRect(0, 606, 1024, 34);
  panel(ctx, 862, 44, 146, 36, 'rgba(232,67,46,0.95)');
  text(ctx, '◀◀ REPLAY', 935, 62, 18, '#fff', 'center', 900);
  const b = state.banner;
  if (b) {
    const c = THREAD_COLOURS[b.side];
    text(ctx, `${b.scorer} ${b.minute}' · ${b.stitches}-STITCH THREAD · ${Math.round(55)}% SPEED`, 512, 623, 15, c, 'center', 900);
  }
}

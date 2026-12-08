// The replay dressing: a REPLAY badge in the corner, letterbox bars, and the scorer's line underneath.
import { panel, text, outlined, FONT } from '../hud/hud-text.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';

export function drawReplayBadge(ctx, state) {
  const r = state.replay;
  if (!r || r.done) return;
  ctx.fillStyle = '#05070d';
  ctx.fillRect(0, 0, 1024, 34);
  ctx.fillRect(0, 606, 1024, 34);
  panel(ctx, 862, 44, 146, 36, 'rgba(232,67,46,0.95)');
  text(ctx, '◀◀ REPLAY', 935, 62, 18, '#fff', 'center', 900);
  const b = state.banner;
  if (b) {
    // The headline says what the tape is showing: the loaded shot's speed and how high it flew in.
    const what = b.stitches > 0 ? `${b.stitches} STITCHES · ${b.speedKmh} km/h · ${b.riseM} m HIGH` : `${b.speedKmh} km/h · ${b.riseM} m HIGH`;
    let size = 30;
    ctx.font = `900 ${size}px ${FONT}`;
    while (size > 18 && ctx.measureText(what).width > 760) ctx.font = `900 ${--size}px ${FONT}`;
    outlined(ctx, what, 430, 66, size, '#ffffff', '#0a1020');
    const c = THREAD_COLOURS[b.side];
    text(ctx, `${b.scorer} ${b.minute}' · ${b.stitches}-STITCH THREAD · ${Math.round(55)}% SPEED`, 512, 623, 15, c, 'center', 900);
  }
}

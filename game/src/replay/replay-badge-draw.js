// The replay dressing: a REPLAY badge in the corner, letterbox bars, and the scorer's line underneath.
import { panel, text, outlined, FONT } from '../hud/hud-text.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';

export function drawReplayBadge(ctx, state) {
  const r = state.replay;
  if (!r || r.done) return;
  ctx.fillStyle = '#05070d';
  ctx.fillRect(0, 0, 1024, 34);
  ctx.fillRect(0, 606, 1024, 34);
  panel(ctx, 864, 44, 144, 34, 'rgba(232,67,46,0.96)', 'rgba(255,255,255,0.45)');
  text(ctx, '◀◀ REPLAY', 936, 61, 16, '#fff', 'center', 900);
  outlined(ctx, 'REPLAY: THE SHOT RISES', 440, 62, 34, '#ffffff', '#0a1020');
  const b = state.banner;
  if (b) {
    const st = b.stitches ?? 0;
    const boost = Math.min(60, st * 10);
    const what = st > 0
      ? `${st}-PASS MOVE (+${boost}% SHOT) · ${b.speedKmh} km/h · RISES ${b.riseM} m UP`
      : `${b.speedKmh} km/h · RISES ${b.riseM} m UP`;
    ctx.font = `900 13px ${FONT}`;
    const w = Math.min(660, ctx.measureText(what).width + 28);
    panel(ctx, 440 - w / 2, 84, w, 26, 'rgba(10,15,30,0.93)', THREAD_COLOURS[b.side ?? 0]);
    text(ctx, what, 440, 97.5, 12.5, THREAD_COLOURS[b.side ?? 0], 'center', 900);
    const c = THREAD_COLOURS[b.side ?? 0];
    text(ctx, `${b.scorer.toUpperCase()} ${b.minute}' · ${st}-PASS THREAD · 55% SLOW MOTION`, 512, 623, 14.5, c, 'center', 900);
  }
}

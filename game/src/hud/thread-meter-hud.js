// The thread meter at the top centre: six knots that light up as passes connect, and what the next shot
// is worth. It is the one number that matters while you build a move.
import { panel, text, outlined } from './hud-text.js';
import { stitchesFor, MAX_STITCHES } from '../thread/pass-thread-loom.js';
import { shotLoad } from '../thread/stitch-shot-charge.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';

export function drawThreadMeter(ctx, state) {
  const side = state.thread.side >= 0 ? state.thread.side : Math.max(0, state.humanSide);
  const s = stitchesFor(state.thread, side);
  const color = THREAD_COLOURS[side];
  const cx = 600;
  const y = 14;
  const w = 300;
  panel(ctx, cx - w / 2 + 70, y, w, 44, 'rgba(12,16,32,0.9)', s >= 4 ? color : null);
  const x0 = cx - w / 2 + 84;
  text(ctx, `${state.teams[side].club.short} THREAD`, x0, y + 14, 12, color, 'left', 900);
  for (let i = 0; i < MAX_STITCHES; i++) {
    const kx = x0 + 6 + i * 21;
    const on = i < s;
    ctx.fillStyle = on ? color : 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.arc(kx, y + 31, 7.5, 0, Math.PI * 2);
    ctx.fill();
    if (i < MAX_STITCHES - 1) {
      ctx.fillStyle = i < s - 1 ? color : 'rgba(255,255,255,0.18)';
      ctx.fillRect(kx + 7, y + 30, 7, 2);
    }
  }
  const load = shotLoad(s);
  outlined(ctx, s === 0 ? 'PASS TO LOAD' : `SHOT ${load.label}`, x0 + 210, y + 23, s >= 5 ? 20 : 18, s === 0 ? '#cfd6e6' : color, 'rgba(0,0,0,0.6)');
}

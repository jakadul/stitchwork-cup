// Unified top-right thread card: six glowing stitch knots, live shot multiplier, and integrated
// coach readout (passes woven, distance, keeper hold %) inside one sleek gold-framed panel.
import { panel, text, outlined } from './hud-text.js';
import { stitchesFor, MAX_STITCHES } from '../thread/pass-thread-loom.js';
import { shotLoad } from '../thread/stitch-shot-charge.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';
import { coachLine } from './coach-banner.js';

export function drawThreadMeter(ctx, state) {
  const side = state.thread.side >= 0 ? state.thread.side : Math.max(0, state.humanSide);
  const s = stitchesFor(state.thread, side);
  const color = THREAD_COLOURS[side];
  const line = !state.banner ? coachLine(state) : null;
  const w = 486;
  const x = 1008 - w;
  const y = 10;
  const h = 76;
  const edge = line && line.tone === 'warn' ? '#ff9a5a' : s >= 3 ? color : 'rgba(255,255,255,0.18)';
  panel(ctx, x, y, w, h, 'rgba(10,15,30,0.95)', edge);
  const x0 = x + 16;
  text(ctx, `${state.teams[side].club.short} THREAD · EVERY PASS LOADS THE SHOT`, x0, y + 13, 10, color, 'left', 900);
  for (let i = 0; i < MAX_STITCHES; i++) {
    const kx = x0 + 8 + i * 24;
    const on = i < s;
    ctx.fillStyle = on ? color : 'rgba(255,255,255,0.16)';
    ctx.beginPath();
    ctx.arc(kx, y + 34, 8, 0, Math.PI * 2);
    ctx.fill();
    if (i < MAX_STITCHES - 1) {
      ctx.fillStyle = i < s - 1 ? color : 'rgba(255,255,255,0.16)';
      ctx.fillRect(kx + 8, y + 33, 8, 2);
    }
  }
  const load = shotLoad(s);
  outlined(ctx, s === 0 ? 'PASS TO LOAD' : `SHOT ${load.label}`, x + w - 16, y + 31, s >= 5 ? 24 : 21, s === 0 ? '#cfd6e6' : color, 'rgba(0,0,0,0.65)', 'right');
  // Integrated coaching stakes footer inside the same card.
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(x + 1, y + 53, w - 2, 22);
  const sub = line ? line.text : 'WEAVE PASSES TO CHARGE YOUR SHOT · TACKLES SNAP IT · HOLD 4S FRAYS IT';
  let sz = 10.5;
  ctx.font = `900 ${sz}px "Trebuchet MS", sans-serif`;
  if (ctx.measureText(sub).width > w - 20) sz = 9.5;
  text(ctx, sub, x + w / 2, y + 64, sz, line && line.tone === 'warn' ? '#ffd0b0' : '#fff2bf', 'center', 900);
}

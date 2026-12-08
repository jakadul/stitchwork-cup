// The live commentary broadcast bar: one vivid line behind a red LIVE badge, sewn onto the grass
// apron between the near touchline and the dock, as wide as the dock itself.
import { panel, text } from './hud-text.js';
import { currentLine, SHOW } from '../commentary/commentator.js';

export function drawCommentary(ctx, state) {
  const raw = currentLine(state);
  if (!raw) return;
  const line = raw.toUpperCase();
  const age = state.t - state.commentary.t;
  const alpha = Math.min(1, age * 4, (SHOW - age) * 1.5);
  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);
  const x = 104;
  const y = 508;
  const w = 786;
  const h = 26;
  panel(ctx, x, y, w, h, 'rgba(10,15,30,0.9)', 'rgba(255,255,255,0.16)');
  ctx.fillStyle = '#e8432e';
  ctx.beginPath();
  ctx.roundRect(x + 2, y + 2, 44, h - 4, 3);
  ctx.fill();
  text(ctx, 'LIVE', x + 24, y + h / 2, 11, '#ffffff', 'center', 900);
  let size = 12.5;
  ctx.font = `800 ${size}px "Trebuchet MS", sans-serif`;
  if (ctx.measureText(line).width > w - 66) size = 11;
  text(ctx, line, x + 56, y + h / 2, size, '#f4f7ff', 'left', 800);
  ctx.restore();
}

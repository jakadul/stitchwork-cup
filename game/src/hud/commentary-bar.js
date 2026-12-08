// The live commentary broadcast bar: one vivid line behind a red LIVE badge, sewn onto the grass
// apron between the near touchline and the dock, as wide as the dock itself.
import { panel, text } from './hud-text.js';
import { currentLine, SHOW } from '../commentary/commentator.js';

export function drawCommentary(ctx, state) {
  const raw = currentLine(state);
  if (!raw) return;
  const line = raw.toUpperCase();
  const age = state.t - state.commentary.t;
  const alpha = Math.min(1, (age + 0.35) * 4, (SHOW - age) * 1.5);
  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);
  const x = 160;
  const y = 513;
  const w = 704;
  const h = 22;
  ctx.fillStyle = 'rgba(10,15,30,0.92)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#e8432e';
  ctx.beginPath();
  ctx.roundRect(x + 2, y + 2, 38, h - 4, 3);
  ctx.fill();
  text(ctx, 'LIVE', x + 21, y + h / 2 + 0.5, 10, '#ffffff', 'center', 900);
  let size = 11;
  ctx.font = `800 ${size}px "Trebuchet MS", sans-serif`;
  if (ctx.measureText(line).width > w - 54) size = 10;
  text(ctx, line, x + 48, y + h / 2 + 0.5, size, '#f4f7ff', 'left', 800);
  ctx.restore();
}

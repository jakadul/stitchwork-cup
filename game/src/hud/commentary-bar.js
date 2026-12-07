// The commentary caption: one line in quotes, low and centred, fading out after a few seconds.
import { text } from './hud-text.js';
import { currentLine } from '../commentary/commentator.js';

export function drawCommentary(ctx, state) {
  const raw = currentLine(state);
  if (!raw) return;
  const line = raw.toUpperCase();
  const age = state.t - state.commentary.t;
  const alpha = Math.min(1, age * 4, (3.8 - age) * 2);
  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.font = 'italic 800 16px "Trebuchet MS", sans-serif';
  const w = Math.min(640, ctx.measureText(line).width + 40);
  ctx.fillStyle = 'rgba(10,14,26,0.72)';
  ctx.fillRect(512 - w / 2, 554, w, 28);
  ctx.fillStyle = '#ffd23a';
  ctx.fillRect(512 - w / 2, 554, 4, 28);
  text(ctx, `“${line}”`, 512, 568, 16, '#ffffff', 'center', 800);
  ctx.restore();
}

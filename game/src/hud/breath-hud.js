// The controlled player's card, bottom left: number, name, and the breath bar that sprinting drains.
import { panel, text } from './hud-text.js';

export function drawBreathCard(ctx, state) {
  const p = state.selected;
  if (!p) return;
  const x = 16;
  const y = 584;
  panel(ctx, x, y, 236, 42, 'rgba(12,16,32,0.88)');
  text(ctx, String(p.num), x + 22, y + 21, 24, '#ffd23a', 'center', 900);
  text(ctx, p.name.toUpperCase(), x + 44, y + 13, 14, '#fff', 'left', 800);
  const bw = 150;
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.fillRect(x + 44, y + 25, bw, 9);
  const b = p.breath;
  ctx.fillStyle = b > 0.5 ? '#5fe07a' : b > 0.25 ? '#ffc93a' : '#ff5a4d';
  ctx.fillRect(x + 44, y + 25, bw * b, 9);
  text(ctx, p.sprinting ? 'SPRINT' : 'BREATH', x + 200, y + 30, 10, p.sprinting ? '#ff9a5a' : '#9fb0cc', 'left', 800);
}

// Clean bottom-left controlled player card: squad number, name, and crisp stamina breath bar.
import { panel, text } from './hud-text.js';

export function drawBreathCard(ctx, state) {
  const p = state.selected;
  if (!p) return;
  const x = 16;
  const y = 576;
  const w = 230;
  const h = 48;
  panel(ctx, x, y, w, h, 'rgba(10,15,30,0.92)', 'rgba(255,255,255,0.16)');
  text(ctx, String(p.num), x + 22, y + 24, 24, '#ffd23a', 'center', 900);
  text(ctx, p.name.toUpperCase(), x + 44, y + 15, 13.5, '#fff', 'left', 800);
  const bw = 128;
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.fillRect(x + 44, y + 29, bw, 9);
  const b = p.breath;
  ctx.fillStyle = b > 0.5 ? '#5fe07a' : b > 0.25 ? '#ffc93a' : '#ff5a4d';
  ctx.fillRect(x + 44, y + 29, bw * b, 9);
  text(ctx, p.sprinting ? 'SPRINT' : 'BREATH', x + 178, y + 33.5, 9.5, p.sprinting ? '#ff9a5a' : '#9fb0cc', 'left', 800);
}

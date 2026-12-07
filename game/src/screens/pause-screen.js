// Pause: the match frozen under a panel with the controls and the rule.
import { panel, text, outlined } from '../hud/hud-text.js';

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(8,12,26,0.6)';
  ctx.fillRect(0, 0, 1024, 640);
  panel(ctx, 262, 160, 500, 300, 'rgba(12,18,38,0.95)', '#ffd23a');
  outlined(ctx, 'PAUSED', 512, 205, 40, '#ffd23a', '#000');
  const lines = [
    'WASD / ARROWS · RUN        SHIFT · SPRINT',
    'CLICK / SPACE · PASS TO THE MAN NEAREST THE CURSOR',
    'RIGHT-CLICK / F · SHOOT AT THE CURSOR',
    'E · PRESS AND TACKLE        Q · SWITCH PLAYER',
    'EVERY PASS ADDS A STITCH · STITCHES LOAD THE SHOT',
  ];
  lines.forEach((l, i) => text(ctx, l, 512, 260 + i * 30, 14, i === 4 ? '#ffd23a' : '#dfe6f3', 'center', 800));
  text(ctx, 'ESC · RESUME      ENTER · QUIT TO TITLE', 512, 425, 15, '#ffffff', 'center', 900);
}

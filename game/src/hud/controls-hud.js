// The key reminder along the bottom edge, in small caps between the player card and the radar.
import { text } from './hud-text.js';

const KEYS = [
  ['WASD', 'RUN'],
  ['SHIFT', 'SPRINT'],
  ['CLICK', 'PASS'],
  ['R-CLICK/F', 'SHOOT'],
  ['E', 'PRESS'],
  ['R', 'ONE-TWO'],
  ['Q', 'SWITCH'],
];

export function drawControlsStrip(ctx) {
  let x = 262;
  const y = 617;
  for (const [key, what] of KEYS) {
    ctx.font = '800 11px "Trebuchet MS", sans-serif';
    const kw = ctx.measureText(key).width + 10;
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.roundRect(x, y - 9, kw, 18, 3);
    ctx.fill();
    text(ctx, key, x + kw / 2, y, 11, '#111', 'center', 900);
    text(ctx, what, x + kw + 4, y, 11, '#ffffff', 'left', 800);
    x += kw + ctx.measureText(what).width + 18;
  }
}

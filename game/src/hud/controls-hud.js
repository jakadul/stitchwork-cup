// The key reminder along the bottom edge, two rows in small caps between the player card and the radar.
import { text } from './hud-text.js';

const ROWS = [
  [['WASD', 'RUN'], ['SHIFT', 'SPRINT'], ['CLICK', 'PASS'], ['R-CLICK/F', 'SHOOT'], ['E', 'PRESS']],
  [['R', 'ONE-TWO'], ['X', 'FEINT'], ['C', 'CHIP'], ['Q', 'SWITCH'], ['P', 'PAUSE · T TACTICS']],
];

export function drawControlsStrip(ctx) {
  ROWS.forEach((keys, r) => drawRow(ctx, keys, 262, 600 + r * 22));
}

function drawRow(ctx, keys, x0, y) {
  let x = x0;
  for (const [key, what] of keys) {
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

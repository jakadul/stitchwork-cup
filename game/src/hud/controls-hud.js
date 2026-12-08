// Unified bottom-centre broadcast dock: live commentary bar on top and a clean, understated inline
// key legend underneath, replacing noisy pill stacks with calm broadcast typography.
import { panel, text } from './hud-text.js';
import { currentLine, SHOW } from '../commentary/commentator.js';

const ITEMS = [
  ['WASD', 'Move'], ['Shift', 'Sprint'], ['Click', 'Pass'], ['R-Click', 'Shoot'],
  ['E', 'Press'], ['V', 'Slide'], ['X', 'Feint'], ['C', 'Chip'],
  ['R', '1-2'], ['B', 'Sub'], ['T', 'Tactics'], ['P', 'Pause'],
];

export function drawControlsStrip(ctx, state = null) {
  const x = 256;
  const y = 576;
  const w = 572;
  const h = 48;
  panel(ctx, x, y, w, h, 'rgba(10,15,30,0.9)', 'rgba(255,255,255,0.14)');
  const raw = state ? currentLine(state) : null;
  const line = raw ? raw.toUpperCase() : 'CLICK PASS TO WEAVE · RIGHT-CLICK SHOOT LOADED · E PRESS · V SLIDE';
  const live = Boolean(raw);
  ctx.fillStyle = live ? '#e8432e' : 'rgba(255,210,58,0.2)';
  ctx.beginPath();
  ctx.roundRect(x + 8, y + 5, 38, 17, 3);
  ctx.fill();
  text(ctx, live ? 'LIVE' : 'PLAY', x + 27, y + 13.5, 9, live ? '#ffffff' : '#ffd23a', 'center', 900);
  let sz = 11.2;
  ctx.font = `800 ${sz}px "Trebuchet MS", sans-serif`;
  if (ctx.measureText(line).width > w - 64) sz = 10;
  text(ctx, line, x + 54, y + 13.5, sz, '#f4f7ff', 'left', 800);
  ctx.fillStyle = 'rgba(255,255,255,0.09)';
  ctx.fillRect(x + 8, y + 26, w - 16, 1);
  drawInlineLegend(ctx, x + w / 2, y + 37.5);
}

function drawInlineLegend(ctx, cx, y) {
  ctx.font = '800 8.8px "Trebuchet MS", sans-serif';
  let total = 0;
  const parts = ITEMS.map(([k, v]) => {
    const kw = ctx.measureText(k).width;
    const vw = ctx.measureText(' ' + v).width;
    const step = kw + vw + 7.5;
    total += step;
    return { k, v, kw, step };
  });
  let x = cx - (total - 7.5) / 2;
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    text(ctx, p.k, x, y, 8.8, '#ffd23a', 'left', 900);
    text(ctx, ` ${p.v}`, x + p.kw, y, 8.8, '#c7d3e8', 'left', 700);
    x += p.step;
  }
}

export { SHOW };

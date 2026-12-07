// The rule card on the title screen: a worked example (three passes knot three stitches and the shot
// from the last knot rises at x1.6 into the goal) and the four lines of the rule underneath.
import { panel, text, outlined } from '../hud/hud-text.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';

const RULE_LINES = [
  ['3 PASSES = 3 STITCHES', 'THE NEXT SHOT RISES AT x1.6'],
  ['A TACKLE SNAPS THE THREAD', 'PRESS THEIR PASSERS, NOT THE BALL'],
  ['A HELD BALL FRAYS IT', 'ONE STITCH LOST EVERY 4 SECONDS'],
  ['SPRINTING COSTS BREATH', 'LEGS REFILL SLOWER LATE ON'],
];

export function exampleThread(ctx, x, y) {
  const c = THREAD_COLOURS[0];
  const knots = [[x, y + 60], [x + 70, y + 20], [x + 140, y + 70], [x + 210, y + 25]];
  ctx.strokeStyle = c;
  ctx.lineWidth = 5;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  knots.forEach(([kx, ky], i) => (i ? ctx.lineTo(kx, ky) : ctx.moveTo(kx, ky)));
  ctx.stroke();
  knots.forEach(([kx, ky], i) => {
    ctx.fillStyle = '#0c1226';
    ctx.beginPath();
    ctx.arc(kx, ky, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c;
    ctx.lineWidth = 3;
    ctx.stroke();
    text(ctx, String(i), kx, ky + 1, 15, c, 'center', 900);
  });
  // The shot from the last knot, rising into a goal.
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.moveTo(x + 224, y + 20);
  ctx.quadraticCurveTo(x + 300, y - 30, x + 350, y + 18);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.strokeRect(x + 340, y + 2, 46, 34);
  outlined(ctx, 'x1.6', x + 300, y - 28, 24, c, '#000');
}

/** The whole card at (x, y): 464 by 330. */
export function drawRuleCard(ctx, x, y) {
  panel(ctx, x, y, 464, 330, 'rgba(12,18,38,0.92)');
  exampleThread(ctx, x + 30, y + 52);
  RULE_LINES.forEach(([a, b], i) => {
    text(ctx, a, x + 26, y + 172 + i * 38, 16, THREAD_COLOURS[0], 'left', 900);
    text(ctx, b, x + 26, y + 190 + i * 38, 13, '#cfd6e6', 'left', 800);
  });
}

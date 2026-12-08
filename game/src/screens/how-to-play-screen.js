// How to play: four cards, one per rule, each with a small drawing of it happening.
import { panel, text, outlined } from '../hud/hud-text.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';

function knot(ctx, x, y, n, c) {
  ctx.fillStyle = '#0c1226';
  ctx.beginPath();
  ctx.arc(x, y, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = c;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, String(n), x, y + 1, 12, c, 'center', 900);
}

function threadDrawing(ctx, x, y, n, c, cut = false) {
  ctx.strokeStyle = c;
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let i = 0; i <= n; i++) {
    const px = x + i * 38;
    const py = y + (i % 2 ? -14 : 10);
    if (i === 0) ctx.moveTo(px, py);
    else if (cut && i === n) {
      ctx.stroke();
      ctx.strokeStyle = '#ff5a4a';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(x + (i - 1) * 38, y + ((i - 1) % 2 ? -14 : 10));
      ctx.lineTo(px, py);
    } else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.setLineDash([]);
  for (let i = 1; i <= n; i++) knot(ctx, x + i * 38, y + (i % 2 ? -14 : 10), i, c);
}

const CARDS = [
  { title: 'PASS · ADD A STITCH', lines: ['Every pass knots one stitch;', 'a link through their plan\'s gap', 'knots two. Click a man or Space.'], draw: (ctx, x, y) => threadDrawing(ctx, x, y, 4, THREAD_COLOURS[0]) },
  { title: 'SHOOT · SPEND THE THREAD', lines: ['A shot carries every stitch:', '3 = x1.6 · 6 = x2.2 ROCKET.', 'Unloaded shots are easy saves.'], draw: (ctx, x, y) => {
    threadDrawing(ctx, x, y, 3, THREAD_COLOURS[0]);
    outlined(ctx, 'x1.6', x + 170, y - 8, 22, THREAD_COLOURS[0], '#000');
  } },
  { title: 'PRESS · SNAP THEIRS', lines: ['A tackle cuts their thread.', 'Come from in front: lunging', 'from behind gives away fouls.'], draw: (ctx, x, y) => threadDrawing(ctx, x, y, 4, THREAD_COLOURS[1], true) },
  { title: 'BREATHE · PACE IT', lines: ['Sprinting drains breath, and', 'it refills slower late on.', 'Hold the ball 4 s and it frays.'], draw: (ctx, x, y) => {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i < 2 ? '#ff7a4a' : '#5dff7a';
      ctx.fillRect(x + i * 34, y - 12, 28, 24);
    }
  } },
];

export function drawHowToPlay(ctx) {
  ctx.fillStyle = '#0c1226';
  ctx.fillRect(0, 0, 1024, 640);
  outlined(ctx, 'HOW TO PLAY', 512, 50, 36, '#ffd23a', '#000');
  CARDS.forEach((c, i) => {
    const x = 40 + (i % 2) * 482;
    const y = 90 + Math.floor(i / 2) * 250;
    panel(ctx, x, y, 462, 230, 'rgba(255,255,255,0.06)', i % 2 ? null : 'rgba(255,210,58,0.4)');
    text(ctx, c.title, x + 20, y + 28, 19, THREAD_COLOURS[0], 'left', 900);
    c.draw(ctx, x + 40, y + 96);
    c.lines.forEach((l, k) => text(ctx, l.toUpperCase(), x + 20, y + 152 + k * 22, 14, '#dfe6f3', 'left', 800));
  });
  text(ctx, 'E PRESS · V SLIDE TACKLE · X FEINT · C CHIP · R ONE-TWO · B SUB · T TACTICS · 1 / 2 HALF-TIME TALK · P PAUSE', 512, 584, 12.5, '#ffd23a', 'center', 900);
  text(ctx, 'ESC OR ENTER · BACK', 512, 612, 15, '#ffffff', 'center', 900);
}

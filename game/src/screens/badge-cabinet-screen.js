// The badge cabinet: all sixteen stitch badges in a four-by-four case. A won badge is a gold roundel
// with a stitched rim and the club that won it; a missing one is a grey outline with what it asks.
import { panel, text, outlined } from '../hud/hud-text.js';
import { BADGES, loadBadges, badgeTally } from '../records/stitch-badges.js';

function roundel(ctx, x, y, r, won) {
  ctx.fillStyle = won ? '#ffd23a' : 'rgba(255,255,255,0.06)';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  // The stitched rim: short dashes round the edge.
  ctx.strokeStyle = won ? '#7a5200' : 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.arc(x, y, r - 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
}

export function drawBadgeCabinet(ctx, have = loadBadges()) {
  ctx.fillStyle = '#0c1226';
  ctx.fillRect(0, 0, 1024, 640);
  outlined(ctx, 'THE BADGE CABINET', 512, 46, 34, '#ffd23a', '#000');
  text(ctx, `${badgeTally(have)} STITCH BADGES WON · CHECKED AT EVERY FULL TIME`, 512, 80, 13, '#9fb0cc', 'center', 900);
  BADGES.forEach((b, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 72 + col * 224;
    const y = 100 + row * 118;
    const won = !!have[b.id];
    panel(ctx, x, y, 208, 108, won ? 'rgba(255,210,58,0.12)' : 'rgba(255,255,255,0.04)', won ? '#ffd23a' : '#2a3352');
    roundel(ctx, x + 40, y + 54, 26, won);
    text(ctx, b.name.split(' ').filter((w) => w.length > 2).slice(0, 2).map((w) => w[0]).join(''), x + 40, y + 55, 15, won ? '#3a2800' : '#56607a', 'center', 900);
    text(ctx, b.name, x + 78, y + 38, 13, won ? '#ffffff' : '#8a94ad', 'left', 900);
    text(ctx, b.note, x + 78, y + 60, 10, won ? '#ffe9a6' : '#6c7891', 'left', 800);
    if (won) text(ctx, `WON WITH ${have[b.id].club}`, x + 78, y + 80, 9, '#5dff7a', 'left', 900);
  });
  text(ctx, 'ENTER OR ESC · BACK', 512, 604, 15, '#ffffff', 'center', 900);
}

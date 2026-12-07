// THE LOOM: the match's passing drawn as thread. Each shirt sits at its average position, and every
// passer → receiver pair is joined by a thread as thick as the stitches they wove. The three busiest
// links are named underneath, with the side's longest thread and how many were snapped.
import { panel, text, outlined } from '../hud/hud-text.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';
import { linksOf, involvement } from '../stats/pass-network.js';
import { averageSpot } from '../stats/position-sampler.js';
import { topDownPitch } from '../stats/top-down-pitch.js';

export function drawLoomMap(ctx, state, side, box = { x: 132, y: 96, w: 560, h: 362 }) {
  const team = state.teams[side];
  const colour = THREAD_COLOURS[side];
  const map = topDownPitch(ctx, box.x, box.y, box.w, box.h);
  const players = team.players.filter((p) => !p.sentOff);
  const byNum = new Map(players.map((p) => [p.num, p]));
  const links = linksOf(state, side);
  const top = links[0] ? links[0].n : 1;
  ctx.lineCap = 'round';
  for (const l of links) {
    const a = byNum.get(l.from);
    const b = byNum.get(l.to);
    if (!a || !b) continue;
    const pa = map.at(averageSpot(a).x, averageSpot(a).y);
    const pb = map.at(averageSpot(b).x, averageSpot(b).y);
    ctx.strokeStyle = colour;
    ctx.globalAlpha = 0.25 + 0.75 * (l.n / top);
    ctx.lineWidth = 1 + 7 * (l.n / top);
    ctx.beginPath();
    ctx.moveTo(pa.x, pa.y);
    ctx.quadraticCurveTo((pa.x + pb.x) / 2 + (pb.y - pa.y) * 0.12, (pa.y + pb.y) / 2 - (pb.x - pa.x) * 0.12, pb.x, pb.y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  for (const p of players) {
    const at = map.at(averageSpot(p).x, averageSpot(p).y);
    const r = 11 + Math.min(9, involvement(p) * 0.35);
    ctx.fillStyle = team.kit.shirt;
    ctx.beginPath();
    ctx.arc(at.x, at.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = colour;
    ctx.lineWidth = 3;
    ctx.stroke();
    outlined(ctx, String(p.num), at.x, at.y + 1, 14, '#ffffff', '#000');
  }
  // The side panel: busiest links and the thread totals.
  const px = box.x + box.w + 20;
  panel(ctx, px, box.y, 1024 - px - 40, box.h, 'rgba(12,18,38,0.92)');
  text(ctx, `${team.club.short} · THE LOOM`, px + 16, box.y + 24, 18, colour, 'left', 900);
  text(ctx, 'BUSIEST THREADS', px + 16, box.y + 58, 12, '#9fb0cc', 'left', 900);
  links.slice(0, 4).forEach((l, i) => {
    const a = byNum.get(l.from);
    const b = byNum.get(l.to);
    if (!a || !b) return;
    text(ctx, `${a.num} → ${b.num}`, px + 16, box.y + 86 + i * 34, 17, '#ffffff', 'left', 900);
    text(ctx, `${l.n} ST`, px + 186, box.y + 86 + i * 34, 17, colour, 'right', 900);
    text(ctx, `${a.name.split(' ').pop()} TO ${b.name.split(' ').pop()}`, px + 16, box.y + 102 + i * 34, 11, '#9fb0cc', 'left', 800);
  });
  const led = state.ledger[side];
  const facts = [
    [`${led.stitches}`, 'STITCHES WOVEN'],
    [`${led.longest}`, 'LONGEST THREAD'],
    [`${led.snappedAgainst}`, 'SNAPPED BY THEM'],
  ];
  facts.forEach(([n, label], i) => {
    const y = box.y + 248 + i * 36;
    text(ctx, n, px + 16, y, 24, colour, 'left', 900);
    text(ctx, label, px + 64, y, 13, '#dfe6f3', 'left', 900);
  });
}

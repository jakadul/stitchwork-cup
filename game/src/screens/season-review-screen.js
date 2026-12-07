// The end of the season: where the user finished and by how much, the verdict on what the title race
// cost, the final table, the player of the season and the Golden Boot, and a strip of every round's
// result with a mark where points slipped late or a fine was paid.
import { panel, text, outlined, kitChip } from '../hud/hud-text.js';
import { clubById } from '../teams/clubs.js';
import { standings } from '../season/league-table.js';
import { seasonVerdict } from '../season/season-review.js';
import { playerOfTheSeason, averageRating } from '../season/player-season-stats.js';
import { topScorers } from '../season/golden-boot.js';

export function drawSeasonReview(ctx, season) {
  ctx.fillStyle = '#0c1226';
  ctx.fillRect(0, 0, 1024, 640);
  const v = seasonVerdict(season);
  text(ctx, 'THE THREAD LEAGUE · SEASON OVER', 512, 30, 13, '#9fb0cc', 'center', 900);
  outlined(ctx, v.headline, 512, 70, 32, v.place === 1 ? '#ffd23a' : '#ffffff', '#000');
  panel(ctx, 72, 100, 880, 40, v.place === 1 ? 'rgba(40,150,80,0.85)' : 'rgba(200,50,50,0.85)');
  text(ctx, v.verdict, 512, 120, 14, '#ffffff', 'center', 900);
  // Final table.
  panel(ctx, 72, 154, 470, 300, 'rgba(255,255,255,0.05)');
  standings(season.table).forEach((r, i) => {
    const y = 180 + i * 34;
    const club = clubById(r.id);
    const mine = r.id === season.user;
    if (mine) panel(ctx, 78, y - 15, 458, 30, 'rgba(255,210,58,0.2)', '#ffd23a');
    text(ctx, String(i + 1), 98, y, 15, '#9fb0cc', 'center', 900);
    kitChip(ctx, 114, y - 10, 10, 20, club);
    text(ctx, club.name.toUpperCase(), 132, y, 14, '#ffffff', 'left', 800);
    text(ctx, `${r.w}-${r.d}-${r.l}`, 400, y, 13, '#dfe6f3', 'center', 800);
    text(ctx, `${r.pts}${r.fined ? '*' : ''}`, 500, y, 17, '#ffd23a', 'center', 900);
  });
  // Awards.
  const pots = playerOfTheSeason(season);
  panel(ctx, 556, 154, 396, 140, 'rgba(12,18,38,0.92)');
  text(ctx, 'PLAYER OF THE SEASON', 572, 176, 12, '#9fb0cc', 'left', 900);
  if (pots) {
    text(ctx, pots.name, 572, 210, 24, '#ffffff', 'left', 900);
    text(ctx, `${pots.apps} APPS · ${pots.goals} GOALS · AVG ${averageRating(pots).toFixed(1)}`, 572, 242, 13, '#5dff7a', 'left', 900);
  }
  panel(ctx, 556, 304, 396, 150, 'rgba(12,18,38,0.92)');
  text(ctx, 'GOLDEN BOOT', 572, 326, 12, '#ffd23a', 'left', 900);
  topScorers(season, 4).forEach((r, i) => {
    const y = 356 + i * 24;
    text(ctx, `${i + 1}. ${r.name}`, 572, y, 14, r.clubId === season.user ? '#ffd23a' : '#ffffff', 'left', 800);
    text(ctx, `${clubById(r.clubId).short} · ${r.goals}`, 936, y, 13, '#dfe6f3', 'right', 900);
  });
  // Round strip.
  const log = season.log ?? [];
  text(ctx, 'YOUR SEASON', 72, 482, 12, '#9fb0cc', 'left', 900);
  log.forEach((m, i) => {
    const x = 72 + i * 126;
    const word = m.for > m.against ? 'W' : m.for === m.against ? 'D' : 'L';
    panel(ctx, x, 494, 118, 64, word === 'W' ? 'rgba(40,150,80,0.8)' : word === 'D' ? 'rgba(90,90,120,0.8)' : 'rgba(200,50,50,0.8)');
    text(ctx, `${word} ${m.for}-${m.against}`, x + 59, 514, 16, '#ffffff', 'center', 900);
    text(ctx, `v ${m.opp} · R${m.round}`, x + 59, 534, 11, '#ffffff', 'center', 800);
    const marks = [m.lateSwing > 0 ? `-${m.lateSwing} LATE` : '', m.oneShort ? '4 ST' : '', m.fined ? 'FINED' : ''].filter(Boolean).join(' · ');
    if (marks) text(ctx, marks, x + 59, 550, 9, '#ffe9a6', 'center', 900);
  });
  text(ctx, 'ESC · TITLE', 512, 604, 15, '#ffffff', 'center', 900);
}

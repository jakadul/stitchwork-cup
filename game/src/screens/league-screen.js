// The Thread League screen: the table with loom points and stitches, the user's next fixture, the
// last round's results, squad news and the Golden Boot race.
import { panel, text, outlined, kitChip } from '../hud/hud-text.js';
import { clubById } from '../teams/clubs.js';
import { standings } from '../season/league-table.js';
import { userFixture } from '../season/league-season.js';
import { drawSquadNews, drawGoldenBoot } from './league-news-panels.js';

export function drawLeague(ctx, season) {
  ctx.fillStyle = '#0c1226';
  ctx.fillRect(0, 0, 1024, 640);
  outlined(ctx, 'THE THREAD LEAGUE', 512, 48, 36, '#ffd23a', '#000');
  text(ctx, `ROUND ${Math.min(season.round + 1, season.rounds.length)} OF ${season.rounds.length} · 3 FOR A WIN · 1 LOOM POINT FOR A 5-STITCH THREAD`, 512, 84, 13, '#9fb0cc', 'center', 900);
  const cols = [['P', 380], ['W', 420], ['D', 455], ['L', 490], ['GD', 535], ['LOOM', 590], ['ST', 645], ['PTS', 700]];
  const x0 = 60;
  panel(ctx, x0, 102, 680, 36 + 8 * 40, 'rgba(255,255,255,0.05)');
  for (const [h, x] of cols) text(ctx, h, x0 + x - 60 + 10, 120, 12, '#9fb0cc', 'center', 900);
  standings(season.table).forEach((r, i) => {
    const y = 152 + i * 40;
    const club = clubById(r.id);
    const mine = r.id === season.user;
    if (mine) panel(ctx, x0 + 4, y - 17, 672, 34, 'rgba(255,210,58,0.2)', '#ffd23a');
    text(ctx, String(i + 1), x0 + 22, y, 16, '#9fb0cc', 'center', 900);
    kitChip(ctx, x0 + 40, y - 11, 12, 22, club);
    text(ctx, club.name.toUpperCase(), x0 + 60, y, 15, '#ffffff', 'left', 800);
    const vals = [r.p, r.w, r.d, r.l, r.gf - r.ga, r.loom, r.stitches, r.pts];
    vals.forEach((v, k) => text(ctx, String(v), x0 + cols[k][1] - 50, y, k === 7 ? 18 : 15, k === 7 ? '#ffd23a' : k === 5 ? '#7ee8ff' : '#ffffff', 'center', 900));
  });
  // The side panel: next fixture and last round.
  panel(ctx, 760, 102, 224, 456, 'rgba(12,18,38,0.92)');
  const fx = userFixture(season);
  if (fx && !season.done) {
    text(ctx, 'NEXT MATCH', 776, 126, 13, '#9fb0cc', 'left', 900);
    text(ctx, clubById(fx.home).short, 800, 162, 26, '#ffffff', 'center', 900);
    text(ctx, 'v', 872, 162, 18, '#9fb0cc', 'center', 900);
    text(ctx, clubById(fx.away).short, 944, 162, 26, '#ffffff', 'center', 900);
    text(ctx, fx.userHome ? 'AT HOME' : 'AWAY', 872, 190, 12, '#ffd23a', 'center', 900);
  } else if (season.done) {
    const top = standings(season.table)[0];
    text(ctx, 'CHAMPIONS', 872, 130, 14, '#ffd23a', 'center', 900);
    text(ctx, clubById(top.id).name.toUpperCase(), 872, 160, 15, '#ffffff', 'center', 900);
  }
  const last = season.results[season.round - 1];
  if (last) {
    text(ctx, 'LAST ROUND', 776, 232, 13, '#9fb0cc', 'left', 900);
    last.forEach((m, i) => {
      text(ctx, `${clubById(m.h).short} ${m.hg}-${m.ag} ${clubById(m.a).short}`, 872, 262 + i * 26, 15, m.h === season.user || m.a === season.user ? '#ffd23a' : '#dfe6f3', 'center', 800);
    });
  }
  drawSquadNews(ctx, season, 60, 468, 400, 100);
  drawGoldenBoot(ctx, season, 470, 468, 270, 100);
  text(ctx, season.done ? 'SEASON OVER · ESC · TITLE' : 'ENTER · PLAY THE NEXT MATCH     S · SQUAD     ESC · TITLE', 512, 600, 16, '#ffffff', 'center', 900);
}

// Under the league table: SQUAD NEWS (who is suspended or injured, and for how many matches, plus the
// user's player in form) and the GOLDEN BOOT race.
import { panel, text } from '../hud/hud-text.js';
import { clubById } from '../teams/clubs.js';
import { squadNews } from '../season/squad-availability.js';
import { topScorers } from '../season/golden-boot.js';
import { inFormPlayer } from '../season/player-form.js';

export function drawSquadNews(ctx, season, x, y, w, h) {
  panel(ctx, x, y, w, h, 'rgba(12,18,38,0.92)');
  text(ctx, 'SQUAD NEWS', x + 12, y + 16, 12, '#9fb0cc', 'left', 900);
  const lines = squadNews(season, 3);
  const hot = inFormPlayer(season);
  if (hot && hot.arrow === '▲') lines.push(`${clubById(season.user).short} · ${hot.name} · IN FORM ▲ ${hot.avg.toFixed(1)}`);
  if (!lines.length) lines.push('EVERYONE FIT AND AVAILABLE');
  lines.slice(0, 4).forEach((line, i) => {
    const out = /SUSPENDED|INJURED/.test(line);
    text(ctx, line, x + 12, y + 38 + i * 19, 11, out ? '#ff9a8a' : '#5dff7a', 'left', 800);
  });
}

export function drawGoldenBoot(ctx, season, x, y, w, h) {
  panel(ctx, x, y, w, h, 'rgba(12,18,38,0.92)');
  text(ctx, 'GOLDEN BOOT', x + 12, y + 16, 12, '#ffd23a', 'left', 900);
  const top = topScorers(season, 4);
  if (!top.length) text(ctx, 'NO GOALS YET', x + 12, y + 38, 11, '#dfe6f3', 'left', 800);
  top.forEach((r, i) => {
    const ty = y + 38 + i * 19;
    const mine = r.clubId === season.user;
    text(ctx, `${i + 1}. ${r.name}`, x + 12, ty, 12, mine ? '#ffd23a' : '#ffffff', 'left', 800);
    text(ctx, clubById(r.clubId).short, x + w - 60, ty, 11, '#9fb0cc', 'right', 900);
    text(ctx, String(r.goals), x + w - 16, ty, 14, '#ffd23a', 'right', 900);
  });
}

// The squad: all sixteen of the user's players with their season so far: appearances, goals, average
// rating, form, the yellows they carry toward a ban, and whether they are out (and for how long).
import { panel, text, outlined } from '../hud/hud-text.js';
import { clubById } from '../teams/clubs.js';
import { rosterNames } from '../teams/club-roster.js';
import { averageRating } from '../season/player-season-stats.js';
import { formArrow } from '../season/player-form.js';
import { yellowsCarried, YELLOWS_FOR_BAN } from '../season/squad-availability.js';

const COLS = [['#', 96], ['NAME', 120], ['POS', 330], ['TRAIT', 380], ['APPS', 500], ['GOALS', 560], ['AVG', 625], ['FORM', 685], ['BOOKED', 750], ['STATUS', 820]];

export function drawSquad(ctx, season) {
  const club = clubById(season.user);
  ctx.fillStyle = '#0c1226';
  ctx.fillRect(0, 0, 1024, 640);
  outlined(ctx, `${club.name.toUpperCase()} · SQUAD`, 512, 44, 30, '#ffd23a', '#000');
  text(ctx, `ROUND ${Math.min(season.round + 1, season.rounds.length)} OF ${season.rounds.length} · ${YELLOWS_FOR_BAN} YELLOWS = 1 MATCH BAN · FORM IS THE LAST 3 RATINGS`, 512, 76, 12, '#9fb0cc', 'center', 900);
  panel(ctx, 72, 92, 880, 482, 'rgba(255,255,255,0.04)');
  for (const [h, x] of COLS) text(ctx, h, x, 110, 10, '#9fb0cc', h === 'NAME' || h === 'TRAIT' ? 'left' : 'center', 900);
  rosterNames(club).forEach((p, i) => {
    const y = 136 + i * 27;
    const row = season.stats ? season.stats[p.key] : null;
    const out = season.out ? season.out[p.key] : null;
    const avg = averageRating(row);
    if (i === 11) {
      ctx.fillStyle = 'rgba(255,255,255,0.15)';
      ctx.fillRect(84, y - 15, 856, 1);
    }
    text(ctx, String(p.num), 96, y, 13, '#9fb0cc', 'center', 900);
    text(ctx, p.name, 120, y, 14, out ? '#ff9a8a' : '#ffffff', 'left', 800);
    text(ctx, p.role, 330, y, 12, '#dfe6f3', 'center', 900);
    if (p.trait) text(ctx, p.trait, 380, y, 11, '#7ee8ff', 'left', 900);
    text(ctx, String(row ? row.apps : 0), 500, y, 13, '#ffffff', 'center', 800);
    text(ctx, String(row ? row.goals : 0), 560, y, 13, row && row.goals ? '#ffd23a' : '#ffffff', 'center', 900);
    text(ctx, avg === null ? '-' : avg.toFixed(1), 625, y, 13, avg !== null && avg >= 7 ? '#5dff7a' : '#ffffff', 'center', 900);
    const arrow = formArrow(season, p.key);
    text(ctx, arrow || '·', 685, y, 13, arrow === '▲' ? '#5dff7a' : arrow === '▼' ? '#ff7a6a' : '#6c7891', 'center', 900);
    const carried = yellowsCarried(season, p.key);
    for (let k = 0; k < carried; k++) {
      ctx.fillStyle = '#ffd23a';
      ctx.fillRect(740 + k * 9, y - 7, 7, 11);
    }
    text(ctx, out ? `${out.why.split(' ·')[0]} ${out.rounds}` : 'AVAILABLE', 820, y, 11, out ? '#ff7a6a' : '#5dff7a', 'center', 900);
  });
  text(ctx, 'ENTER OR ESC · BACK TO THE TABLE', 512, 604, 15, '#ffffff', 'center', 900);
}

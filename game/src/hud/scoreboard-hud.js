// Unified top-left broadcast scoreboard card: tournament/venue eyebrow, club kits, score, match
// clock, and live match stats (shots, corners, thread xG, possession) in one clean architectural bug.
import { panel, text, kitChip } from './hud-text.js';
import { clockText } from '../match/match-clock.js';
import { boardUp, boardMinutes } from '../match/added-time.js';
import { drawCardIcons } from './card-icons.js';
import { liveStatsLine } from './live-stats-strip.js';

export function drawScoreboard(ctx, state) {
  const [a, b] = state.teams;
  const x = 16;
  const y = 10;
  const w = 348;
  const h = 76;
  panel(ctx, x, y, w, h, 'rgba(10,15,30,0.95)', 'rgba(255,255,255,0.16)');
  // Top eyebrow: tournament stage, ground and weather.
  const stage = state.cupRound ? `STITCHWORK CUP · ${state.cupRound}` : state.league ? 'STITCHWORK LEAGUE' : 'STITCHWORK CUP';
  const rawWx = state.weather && state.weather.label ? state.weather.label : 'CLEAR';
  const wx = rawWx.split('·')[0].trim();
  text(ctx, `${stage} · ${state.stadium.name.toUpperCase()} · ${wx}`, x + 10, y + 10, 9.2, '#e6d395', 'left', 800);
  // Main score & clock row.
  const sy = y + 19;
  kitChip(ctx, x + 10, sy + 5, 11, 24, a.kit);
  text(ctx, a.club.short, x + 29, sy + 16, 20);
  drawCardIcons(ctx, state, x + 29, sy + 27, 0);
  ctx.fillStyle = '#ffd23a';
  ctx.fillRect(x + 96, sy + 2, 82, 30);
  text(ctx, `${a.score} - ${b.score}`, x + 137, sy + 18, 24, '#111', 'center', 900);
  text(ctx, b.club.short, x + 186, sy + 16, 20);
  drawCardIcons(ctx, state, x + 186, sy + 27, 1);
  kitChip(ctx, x + 242, sy + 5, 11, 24, b.kit);
  ctx.fillStyle = '#e8432e';
  ctx.fillRect(x + 264, sy, 84, 34);
  text(ctx, clockText(state).split(' ')[0], x + 306, sy + 12, 16.5, '#fff', 'center', 900);
  text(ctx, state.half === 1 ? '1ST HALF' : '2ND HALF', x + 306, sy + 26.5, 9.5, '#fff', 'center', 800);
  // Integrated live stats footer inside the same card.
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(x + 1, y + 55, w - 2, 20);
  text(ctx, liveStatsLine(state), x + w / 2, y + 65, 9.8, '#cfd9eb', 'center', 800);
  if (boardUp(state)) {
    panel(ctx, x + w + 6, y + 19, 44, 34, '#111', '#5dff7a');
    text(ctx, `+${boardMinutes(state)}`, x + w + 28, y + 36, 19, '#5dff7a', 'center', 900);
  }
}

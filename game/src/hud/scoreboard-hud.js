// The scoreboard bug in the top-left corner: both clubs with their kit colours, the score, the match
// clock and the half, and the last thing that happened underneath.
import { panel, text, kitChip } from './hud-text.js';
import { clockText } from '../match/match-clock.js';
import { boardUp, boardMinutes } from '../match/added-time.js';
import { drawCardIcons } from './card-icons.js';

export function drawScoreboard(ctx, state) {
  const [a, b] = state.teams;
  const x = 16;
  const y = 14;
  panel(ctx, x, y, 330, 44, 'rgba(12,16,32,0.92)');
  kitChip(ctx, x + 8, y + 9, 12, 26, a.kit);
  text(ctx, a.club.short, x + 28, y + 21, 22);
  drawCardIcons(ctx, state, x + 28, y + 32, 0);
  ctx.fillStyle = '#ffd23a';
  ctx.fillRect(x + 92, y + 5, 82, 34);
  text(ctx, `${a.score} - ${b.score}`, x + 133, y + 23, 26, '#111', 'center', 900);
  text(ctx, b.club.short, x + 182, y + 21, 22);
  drawCardIcons(ctx, state, x + 182, y + 32, 1);
  kitChip(ctx, x + 236, y + 9, 12, 26, b.kit);
  ctx.fillStyle = '#e8432e';
  ctx.fillRect(x + 256, y, 74, 44);
  text(ctx, clockText(state).split(' ')[0], x + 293, y + 17, 19, '#fff', 'center', 900);
  text(ctx, state.half === 1 ? '1ST HALF' : '2ND HALF', x + 293, y + 35, 11, '#fff', 'center', 800);
  if (boardUp(state)) {
    // The fourth official's board: added minutes in green on black.
    panel(ctx, x + 334, y, 44, 44, '#111');
    text(ctx, `+${boardMinutes(state)}`, x + 356, y + 23, 22, '#5dff7a', 'center', 900);
  }
  const last = state.ticker[0];
  if (last && state.t - last.t < 6) {
    panel(ctx, x, y + 48, 330, 26, 'rgba(12,16,32,0.78)');
    text(ctx, last.text.slice(0, 44), x + 10, y + 61, 13, last.side === 1 ? '#7ee8ff' : '#ffd23a', 'left', 800);
  }
}

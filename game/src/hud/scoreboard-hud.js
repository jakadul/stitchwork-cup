// Pure, centered top broadcast scoreboard: club crests, crisp scoreline, match clock, a clean
// KICK-OFF -> 45:00 HT -> 90:00 FULL TIME progress bar, and a subtle stadium badge right below.
import { panel, text, kitChip } from './hud-text.js';
import { clockText } from '../match/match-clock.js';
import { matchFraction } from '../match/match-state.js';
import { boardUp, boardMinutes } from '../match/added-time.js';
import { drawCardIcons } from './card-icons.js';

export function drawScoreboard(ctx, state) {
  const [a, b] = state.teams;
  const w = 520;
  const x = (1024 - w) / 2;
  const y = 8;
  const h = 58;
  panel(ctx, x, y, w, h, 'rgba(9,14,28,0.95)', 'rgba(255,255,255,0.22)');

  // Main club / score / clock row.
  const sy = y + 8;
  kitChip(ctx, x + 12, sy + 2, 12, 26, a.kit);
  text(ctx, a.club.name.split(' ')[0].toUpperCase(), x + 32, sy + 15, 18, '#ffffff', 'left', 900);
  drawCardIcons(ctx, state, x + 32, sy + 28, 0);

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(x + 178, sy, 80, 30, 4);
  ctx.fill();
  text(ctx, `${a.score} - ${b.score}`, x + 218, sy + 15.5, 24, '#0e1320', 'center', 900);

  text(ctx, b.club.name.split(' ')[0].toUpperCase(), x + 402, sy + 15, 18, '#ffffff', 'right', 900);
  drawCardIcons(ctx, state, x + 372, sy + 28, 1);
  kitChip(ctx, x + 408, sy + 2, 12, 26, b.kit);

  ctx.fillStyle = '#ffd23a';
  ctx.beginPath();
  ctx.roundRect(x + 430, sy, 80, 30, 4);
  ctx.fill();
  text(ctx, clockText(state).split(' ')[0], x + 470, sy + 15.5, 18, '#111622', 'center', 900);

  if (boardUp(state)) {
    panel(ctx, x + w + 6, sy, 40, 30, '#101622', '#5dff7a');
    text(ctx, `+${boardMinutes(state)}`, x + w + 26, sy + 15, 16, '#5dff7a', 'center', 900);
  }

  // Match clock progress bar: 1ST/2ND HALF -> 45:00 HT -> 90:00 FULL TIME.
  const by = y + 45;
  const barX = x + 84;
  const barW = 312;
  const frac = matchFraction(state);
  text(ctx, state.half === 1 ? '1ST HALF' : '2ND HALF', x + 14, by + 3, 9.5, '#ffd23a', 'left', 900);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath();
  ctx.roundRect(barX, by, barW, 6, 3);
  ctx.fill();
  ctx.fillStyle = '#ffd23a';
  ctx.beginPath();
  ctx.roundRect(barX, by, Math.max(4, barW * frac), 6, 3);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(barX + barW / 2 - 1, by - 2, 2, 10);
  text(ctx, '90:00 FULL TIME', x + w - 12, by + 3, 9.5, '#d5dfef', 'right', 900);

  // Subtle floating stadium & stage tag cleanly under the scoreboard (zero top-corner clutter).
  if (!state.banner) {
    const rawWx = state.weather && state.weather.label ? state.weather.label : 'CLEAR';
    const wx = rawWx.split('·')[0].trim();
    const tag = `${state.stadium.name.toUpperCase()} · ${wx}`;
    ctx.font = '900 10px "Trebuchet MS", sans-serif';
    const tw = ctx.measureText(tag).width + 18;
    const tx = 512 - tw / 2;
    ctx.fillStyle = 'rgba(9,14,28,0.82)';
    ctx.beginPath();
    ctx.roundRect(tx, y + h + 4, tw, 18, 3);
    ctx.fill();
    text(ctx, tag, 512, y + h + 13.5, 10, '#ffd23a', 'center', 900);
  }
}

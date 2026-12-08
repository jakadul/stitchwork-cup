// Pure, centered top broadcast scoreboard: club crests, crisp scoreline, match clock, live
// KICK-OFF -> 45:00 HT -> 90:00 FULL TIME progress bar, and slim broadcast telemetry eyebrow.
import { panel, text, kitChip } from './hud-text.js';
import { clockText } from '../match/match-clock.js';
import { matchFraction } from '../match/match-state.js';
import { boardUp, boardMinutes } from '../match/added-time.js';
import { drawCardIcons } from './card-icons.js';
import { possessionShare } from '../thread/thread-ledger.js';
import { sideXg } from '../stats/expected-goals.js';

export function drawScoreboard(ctx, state) {
  const [a, b] = state.teams;
  const gHome = (state.goals ?? []).filter((g) => g.side === 0).slice(-2).map((g) => `${g.scorer.split(' ').pop()} ${g.minute}'`).join(' · ');
  const gAway = (state.goals ?? []).filter((g) => g.side === 1).slice(-2).map((g) => `${g.scorer.split(' ').pop()} ${g.minute}'`).join(' · ');
  const hasScorers = !!(gHome || gAway);
  const w = 604;
  const x = (1024 - w) / 2;
  const y = 6;
  const h = hasScorers ? 84 : 68;
  panel(ctx, x, y, w, h, 'rgba(15,24,46,0.96)', 'rgba(255,255,255,0.36)');

  // Crisp broadcast eyebrow inside the scoreboard: division round, venue, ball %, shots & xG.
  const rawWx = state.weather && state.weather.label ? state.weather.label : 'CLEAR';
  const wx = rawWx.split('·')[0].trim();
  const pos = Math.round(possessionShare(state.ledger) * 100);
  const sh0 = state.ledger[0].shots;
  const sh1 = state.ledger[1].shots;
  const xg0 = sideXg(state, 0).thread.toFixed(1);
  const xg1 = sideXg(state, 1).thread.toFixed(1);
  const stage = state.cupRound ? `CUP ${state.cupRound}` : `DIV ${a.club.div ?? 1} · MD ${(state.league?.round ?? 13) + 1} OF 34`;
  text(ctx, `${stage} · ${state.stadium.name.toUpperCase()} · ${wx} · BALL ${pos}% · SHOTS ${sh0}-${sh1} · xG ${xg0}-${xg1}`, 512, y + 12, 11, '#fff2b8', 'center', 900);

  // Main club / score / clock row.
  const sy = y + 22;
  kitChip(ctx, x + 12, sy + 2, 12, 26, a.kit);
  text(ctx, a.club.name.split(' ')[0].toUpperCase(), x + 32, sy + 15, 19.5, '#ffffff', 'left', 900);
  drawCardIcons(ctx, state, x + 32, sy + 28, 0);

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(x + 216, sy, 84, 29, 4);
  ctx.fill();
  text(ctx, `${a.score} - ${b.score}`, x + 258, sy + 15, 24, '#0e1320', 'center', 900);

  text(ctx, b.club.name.split(' ')[0].toUpperCase(), x + 480, sy + 15, 19.5, '#ffffff', 'right', 900);
  drawCardIcons(ctx, state, x + 450, sy + 28, 1);
  kitChip(ctx, x + 486, sy + 2, 12, 26, b.kit);

  ctx.fillStyle = '#ffd644';
  ctx.beginPath();
  ctx.roundRect(x + 508, sy, 84, 29, 4);
  ctx.fill();
  text(ctx, clockText(state).split(' ')[0], x + 550, sy + 15, 19, '#0c111e', 'center', 900);

  if (boardUp(state)) {
    panel(ctx, x + w + 6, sy, 40, 29, '#101622', '#5dff7a');
    text(ctx, `+${boardMinutes(state)}`, x + w + 26, sy + 14.5, 16, '#5dff7a', 'center', 900);
  }

  // Match clock progress bar: 1ST/2ND HALF -> 45:00 HT -> 90:00 FULL TIME.
  const by = y + 57;
  const barX = x + 84;
  const barW = 396;
  const frac = matchFraction(state);
  text(ctx, state.half === 1 ? '1ST HALF' : '2ND HALF', x + 14, by + 3, 9.8, '#ffe169', 'left', 900);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath();
  ctx.roundRect(barX, by, barW, 6, 3);
  ctx.fill();
  ctx.fillStyle = '#ffd644';
  ctx.beginPath();
  ctx.roundRect(barX, by, Math.max(4, barW * frac), 6, 3);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(barX + barW / 2 - 1, by - 2, 2, 10);
  text(ctx, '90:00 FULL TIME', x + w - 12, by + 3, 9.8, '#e8effc', 'right', 900);

  // Crisp bright goalscorers + live tactical shape tucked cleanly inside the scoreboard foot.
  if (hasScorers) {
    if (gHome) text(ctx, gHome, x + 16, y + 74, 11.4, '#ffffff', 'left', 900);
    const shapeA = `${a.club.formation ?? '4-3-3'} ${a.tactic ?? 'HIGH PRESS'}`;
    const shapeB = `${b.tactic ?? 'LOW BLOCK'}`;
    text(ctx, `${shapeA} · vs ${shapeB}`, 512, y + 74, 10.2, '#ffe169', 'center', 900);
    if (gAway) text(ctx, gAway, x + w - 16, y + 74, 11.4, '#cbeeff', 'right', 900);
  }
}

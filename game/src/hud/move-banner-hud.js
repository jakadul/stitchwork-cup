// The named-move banner over the stands, under the scoreboard: when a side shapes one of the twelve named
// moves, it says which, what the move was, and what it does to that side's next shot (move-boost.js),
// with a bar that runs down over the seven seconds the boost lasts.
import { panel, text, fitText, kitChip } from './hud-text.js';
import { moveBoost, MOVE_FRESH_SECONDS } from '../thread/move-boost.js';

const W = 576;
const H = 26;
const X = (1024 - W) / 2;
const Y = 88;

export function drawMoveBanner(ctx, state) {
  const m = state.activeMove;
  if (!m || m.side < 0 || m.id === 'FULL_LOOM') return;
  const boost = moveBoost(state, m.side);
  if (!boost) return;
  const team = state.teams[m.side];
  ctx.save();
  ctx.globalAlpha = Math.min(1, boost.left * 2, (state.t - m.t) * 5);
  ctx.fillStyle = 'rgba(12,16,28,0.92)';
  ctx.beginPath();
  ctx.roundRect(X, Y, W, H, 5);
  ctx.fill();
  ctx.strokeStyle = '#ffd23a';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  kitChip(ctx, X + 10, Y + 6, 7, 14, team.kit);
  const effect = boost.pct ? `+${boost.pct}% SHOT` : m.bonus;
  const detail = m.detail ?? '';
  fitText(ctx, `★ ${m.name} (${effect})  ·  ${detail}`, X + 24, Y + 13.5, 11.2, W - 36, '#ffd23a', 'left', 900);
  const frac = Math.max(0, boost.left / MOVE_FRESH_SECONDS);
  ctx.fillStyle = 'rgba(255,210,58,0.85)';
  ctx.fillRect(X + 6, Y + H - 2.5, (W - 12) * frac, 1.8);
  ctx.restore();
}

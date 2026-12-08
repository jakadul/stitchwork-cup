// The named-move banner over the stands, under the scoreboard: when a side shapes one of the twelve named
// moves, it says which, what the move was, and what it does to that side's next shot (move-boost.js),
// with a bar that runs down over the seven seconds the boost lasts.
import { panel, text, fitText, kitChip } from './hud-text.js';
import { moveBoost, MOVE_FRESH_SECONDS } from '../thread/move-boost.js';

const W = 520;
const H = 40;
const X = (1024 - W) / 2;
const Y = 90;

export function drawMoveBanner(ctx, state) {
  const m = state.activeMove;
  // A full loom is already on the dock (6/6 = x2.2); the banner is for the moves that change the next shot.
  if (!m || m.side < 0 || m.id === 'FULL_LOOM') return;
  const boost = moveBoost(state, m.side);
  if (!boost) return;
  const team = state.teams[m.side];
  const club = team.club.name.split(' ')[0].toUpperCase();
  ctx.save();
  ctx.globalAlpha = Math.min(1, boost.left * 2, (state.t - m.t) * 5);
  panel(ctx, X, Y, W, H, 'rgba(9,14,28,0.92)', '#ffd23a');
  kitChip(ctx, X + 12, Y + 7, 8, 14, team.kit);
  const effect = boost.pct ? `NEXT SHOT +${boost.pct}% POWER` : m.bonus;
  fitText(ctx, `★ ${club} · ${m.name} · ${effect}`, X + 26, Y + 15, 13, W - 40, '#ffd23a', 'left', 900);
  fitText(ctx, (m.detail ?? '').toUpperCase(), X + 26, Y + 31, 9.5, W - 40, '#cfd9eb', 'left', 800);
  const frac = Math.max(0, boost.left / MOVE_FRESH_SECONDS);
  ctx.fillStyle = 'rgba(255,210,58,0.85)';
  ctx.fillRect(X + 4, Y + H - 4, (W - 8) * frac, 2);
  ctx.restore();
}

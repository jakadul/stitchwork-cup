// The named-move banner over the stands, under the scoreboard: when a side shapes one of the twelve named
// moves, it says which, what the move was, and what it does to that side's next shot (move-boost.js),
// with a bar that runs down over the seven seconds the boost lasts.
import { panel, text, fitText, kitChip } from './hud-text.js';
import { moveBoost, MOVE_FRESH_SECONDS } from '../thread/move-boost.js';

const W = 604;
const H = 28;
const X = (1024 - W) / 2;
const Y = 94;

export function drawMoveBanner(ctx, state) {
  const m = state.activeMove;
  if (!m || m.side < 0 || m.id === 'FULL_LOOM') return;
  const boost = moveBoost(state, m.side);
  if (!boost) return;
  const team = state.teams[m.side];
  ctx.save();
  ctx.globalAlpha = Math.min(1, boost.left * 2, (state.t - m.t) * 5);
  ctx.fillStyle = 'rgba(15,24,46,0.95)';
  ctx.beginPath();
  ctx.roundRect(X, Y, W, H, 5);
  ctx.fill();
  ctx.strokeStyle = '#ffd644';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  kitChip(ctx, X + 10, Y + 6, 7, 14, team.kit);
  const effect = boost.pct ? `+${boost.pct}% SHOT` : m.bonus;
  const st = Math.max(0, state.thread?.side === m.side ? state.thread.stitches : (m.stitches ?? 0));
  const loadPct = Math.min(60, st * 10);
  const twist = st >= 3 ? `STITCHWORK: EVERY PASS LOADS THE SHOT (+${loadPct}% AT ${st} PASSES)` : (m.detail ?? '');
  fitText(ctx, `★ ${m.name} (${effect}) · ${twist}`, X + 24, Y + 14.5, 11.8, W - 36, '#ffe67d', 'left', 900);
  const frac = Math.max(0, boost.left / MOVE_FRESH_SECONDS);
  ctx.fillStyle = 'rgba(255,210,58,0.85)';
  ctx.fillRect(X + 6, Y + H - 2.5, (W - 12) * frac, 1.8);
  ctx.restore();
}

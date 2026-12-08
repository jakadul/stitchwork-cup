// The goal graphic: a crisp rounded broadcast card anchored left of the tactical radar so GOAL!,
// the scorer, the woven-thread rocket load, and the new scoreline shine with zero HUD collision.
import { outlined, text, panel } from '../hud/hud-text.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';
import { shotLoad } from '../thread/stitch-shot-charge.js';

export function drawGoalBanner(ctx, state) {
  const b = state.banner;
  if (!b || b.kind !== 'goal') return;
  const age = state.t - b.t;
  const slide = Math.min(1, age * 3.2);
  const color = THREAD_COLOURS[b.side];
  const club = state.teams[b.side].club;
  const x = 20;
  const y = 478;
  const w = 720;
  const h = 90;
  ctx.save();
  ctx.globalAlpha = Math.min(1, slide * 1.25);
  panel(ctx, x, y, w, h, 'rgba(10,15,30,0.95)', color);
  ctx.fillStyle = club.shirt;
  ctx.fillRect(x + 2, y + 2, (w - 4) * slide, 5);
  ctx.fillRect(x + 2 + (w - 4) * (1 - slide), y + h - 7, (w - 4) * slide, 5);
  const pulse = 1 + 0.04 * Math.sin(age * 10);
  outlined(ctx, 'GOAL!', x + 114, y + 46, Math.round(50 * pulse), color, '#000');
  text(ctx, `${b.scorer.toUpperCase()}  ${b.minute}'`, x + 230, y + 32, 22, '#ffffff', 'left', 900);
  const label = b.stitches > 0 ? `WOVEN FROM A ${b.stitches}-STITCH THREAD · SHOT ${shotLoad(b.stitches).label}` : 'UNLOADED FINISH';
  text(ctx, label, x + 230, y + 61, label.length > 36 ? 13 : 15, color, 'left', 800);
  panel(ctx, x + w - 118, y + 19, 102, 52, club.shirt, 'rgba(255,255,255,0.28)');
  text(ctx, `${state.teams[0].score} - ${state.teams[1].score}`, x + w - 67, y + 45, 28, club.trim, 'center', 900);
  ctx.restore();
}

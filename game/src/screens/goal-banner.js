// The goal graphic: a band across the screen with GOAL, the scorer and the minute, and the thread the
// goal was woven from (the stitches it took), in the scoring side's thread colour.
import { outlined, text, panel } from '../hud/hud-text.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';
import { shotLoad } from '../thread/stitch-shot-charge.js';

export function drawGoalBanner(ctx, state) {
  const b = state.banner;
  if (!b || b.kind !== 'goal') return;
  const age = state.t - b.t;
  const slide = Math.min(1, age * 3);
  const color = THREAD_COLOURS[b.side];
  const club = state.teams[b.side].club;
  const y = 440;
  ctx.save();
  ctx.globalAlpha = Math.min(1, slide * 1.2);
  ctx.fillStyle = 'rgba(10,14,30,0.88)';
  ctx.fillRect(0, y, 1024, 96);
  ctx.fillStyle = club.shirt;
  ctx.fillRect(0, y, 1024 * slide, 6);
  ctx.fillRect(1024 * (1 - slide), y + 90, 1024 * slide, 6);
  const pulse = 1 + 0.05 * Math.sin(age * 10);
  outlined(ctx, 'GOAL!', 250, y + 48, Math.round(64 * pulse), color, '#000');
  text(ctx, `${b.scorer.toUpperCase()}  ${b.minute}'`, 430, y + 34, 26, '#ffffff', 'left', 900);
  const label = b.stitches > 0 ? `WOVEN FROM A ${b.stitches}-STITCH THREAD · SHOT ${shotLoad(b.stitches).label}` : 'NO THREAD BEHIND IT';
  text(ctx, label, 430, y + 66, label.length > 34 ? 15 : 18, color, 'left', 800);
  panel(ctx, 850, y + 22, 140, 52, club.shirt);
  text(ctx, `${state.teams[0].score} - ${state.teams[1].score}`, 920, y + 48, 32, club.trim, 'center', 900);
  ctx.restore();
}

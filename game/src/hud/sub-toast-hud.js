// Broadcast substitution toast and ground/competition badge: announces manual or tired subs
// cleanly without cluttering the pitch, and identifies the tournament & stadium in the header.
import { panel, text } from './hud-text.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';

/** Subtle competition + venue + weather tag tucked in the dark canopy above the scoreboard. */
export function drawVenueTag(ctx, state) {
  const stage = state.cupRound ? `STITCHWORK CUP · ${state.cupRound}` : state.league ? 'STITCHWORK LEAGUE' : 'STITCHWORK CUP';
  const rawWx = state.weather && state.weather.label ? state.weather.label : 'CLEAR';
  const wx = rawWx.split('·')[0].trim();
  const line = `${stage} · ${state.stadium.name.toUpperCase()} · ${wx}`;
  ctx.font = '800 10px "Trebuchet MS", sans-serif';
  const w = Math.min(430, ctx.measureText(line).width + 20);
  const x = 16;
  const y = 10;
  panel(ctx, x, y, w, 18, 'rgba(14,20,38,0.9)', 'rgba(255,210,58,0.38)');
  text(ctx, line, x + 10, y + 9, 10, '#e8d79b', 'left', 800);
}

/** Shows a brief green/red broadcast substitution card when fresh legs enter the pitch. */
export function drawSubToast(ctx, state) {
  const toast = state.subToast;
  if (!toast) return;
  const age = state.t - toast.t;
  if (age < 0 || age > 4.5) return;
  const alpha = Math.min(1, age * 4, (4.5 - age) * 1.4);
  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);
  const x = 16;
  const y = 540;
  panel(ctx, x, y, 250, 38, 'rgba(10,16,32,0.94)', THREAD_COLOURS[toast.side]);
  text(ctx, `SUB ${toast.club}  ·  ${toast.left} LEFT`, x + 10, y + 11, 10, '#ffd23a', 'left', 900);
  text(ctx, `▲ ${toast.on.toUpperCase()}`, x + 10, y + 27, 11, '#6ef289', 'left', 800);
  text(ctx, `▼ ${toast.off.toUpperCase()}`, x + 132, y + 27, 11, '#ff8d7a', 'left', 800);
  ctx.restore();
}

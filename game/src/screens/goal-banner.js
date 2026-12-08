// Celebratory goal eruption banner: anchors cleanly below the top scoreboard so the right goal,
// diving keeper, rising shot flight arc, confetti, stadium flares and bottom dock stay 100% open.
import { outlined, text, panel } from '../hud/hud-text.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';
import { shotLoad } from '../thread/stitch-shot-charge.js';
import { crowdDecibels } from '../ball/shot-telemetry.js';

export function drawGoalBanner(ctx, state) {
  const b = state.banner;
  if (!b || b.kind !== 'goal') return;
  const age = state.t - b.t;
  const slide = Math.min(1, age * 3.5);
  const color = THREAD_COLOURS[b.side];
  const stadium = state.stadium.name.toUpperCase();
  const db = b.crowdDb ?? crowdDecibels(state);
  const riseM = b.riseM ?? '1.6';
  const speed = b.speedKmh ?? 112;

  ctx.save();
  ctx.globalAlpha = Math.min(1, slide * 1.3);
  const pulse = 1 + 0.03 * Math.sin(age * 10);
  // Headline eruption across upper-center over the far stand roof.
  // The headline names the move the goal was sewn from; the line beneath gives the flight and the noise.
  const st = b.stitches ?? 0;
  const head = st >= 6 ? `GOAL! A ${st}-STITCH ROCKET` : st > 0 ? `GOAL! A ${st}-STITCH MOVE` : `GOAL! ${stadium} IS UP`;
  outlined(ctx, head, 512, 108, Math.round(38 * pulse), '#ffffff', '#0a1020');

  // Sleek plain-English football telemetry card cleanly beneath the celebration headline.
  const load = shotLoad(b.stitches ?? 0).label;
  const line = b.stitches > 0
    ? `${b.minute}' ${b.scorer.toUpperCase()} · SHOT ${load} · ${speed} km/h · ${riseM} m HIGH · ${stadium} ${db} dB`
    : `${b.minute}' ${b.scorer.toUpperCase()} · ${speed} km/h · ${riseM} m HIGH · ${stadium} ${db} dB`;
  ctx.font = '900 12px "Trebuchet MS", sans-serif';
  const w = Math.min(760, ctx.measureText(line).width + 32);
  const x = (1024 - w) / 2;
  panel(ctx, x, 132, w, 26, 'rgba(10,15,30,0.92)', color);
  text(ctx, line, 512, 145.5, 11.5, color, 'center', 900);
  ctx.restore();
}

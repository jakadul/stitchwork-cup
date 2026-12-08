// Celebratory goal eruption banner: anchors cleanly below the top scoreboard so the right goal,
// diving keeper, rising shot flight arc, confetti, stadium flares and bottom dock stay 100% open.
import { outlined, text, panel } from '../hud/hud-text.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';
import { crowdDecibels } from '../ball/shot-telemetry.js';

export function drawGoalBanner(ctx, state) {
  const b = state.banner;
  if (!b || (b.kind !== 'goal' && b.kind !== 'trap')) return;
  const age = state.t - b.t;
  const slide = Math.min(1, age * 3.5);
  const color = THREAD_COLOURS[b.side ?? 0];
  const stadium = state.stadium.name.toUpperCase();
  const db = b.crowdDb ?? crowdDecibels(state);
  const riseM = b.riseM ?? '1.8';
  const speed = b.speedKmh ?? 118;

  ctx.save();
  ctx.globalAlpha = Math.min(1, slide * 1.3);
  const pulse = 1 + 0.03 * Math.sin(age * 10);
  // Headline eruption across upper-center over a sleek translucent scrim so it reads razor-sharp at 768px.
  const head = b.kind === 'trap' ? 'THE PRESS TRAP CLOSES' : `GOAL! ${stadium} ERUPTS`;
  const hsz = Math.round(38 * pulse);
  ctx.font = `900 ${hsz}px "Trebuchet MS", sans-serif`;
  const hw = Math.min(720, ctx.measureText(head).width + 36);
  ctx.fillStyle = 'rgba(8,14,28,0.68)';
  ctx.beginPath();
  ctx.roundRect(512 - hw / 2, 86, hw, 42, 7);
  ctx.fill();
  outlined(ctx, head, 512, 108, hsz, '#ffffff', '#080d1a');

  // Sleek plain-English football telemetry card cleanly beneath the celebration headline.
  const st = b.stitches ?? 0;
  const boost = Math.min(60, st * 10);
  const line = b.kind === 'trap'
    ? (b.detail ?? '2-MAN HIGH PRESS IN DOWNPOUR · PASSING LANES CUT · SNAP THEIR MOVE')
    : st > 0
      ? `${b.minute}' ${b.scorer.toUpperCase()} · ${st}-PASS MOVE (+${boost}% SHOT) · RISES ${riseM} m · ${speed} km/h · CROWD ${db} dB`
      : `${b.minute}' ${b.scorer.toUpperCase()} · RISES ${riseM} m · ${speed} km/h · CROWD ${db} dB`;
  ctx.font = '900 12px "Trebuchet MS", sans-serif';
  const w = Math.min(780, ctx.measureText(line).width + 32);
  const x = (1024 - w) / 2;
  panel(ctx, x, 132, w, 26, 'rgba(10,15,30,0.93)', b.kind === 'trap' ? '#ff6b5a' : color);
  text(ctx, line, 512, 145.5, 11.5, b.kind === 'trap' ? '#ffd23a' : color, 'center', 900);
  ctx.restore();
}

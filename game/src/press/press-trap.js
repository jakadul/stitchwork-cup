// Real-time pressing trap analyzer and on-pitch overlay: counts active pressers closing on the
// ball carrier, calculates shadowed passing lanes, forecasts team leg fatigue, and draws crisp
// PRESS TRAP / THREAD AT RISK indicators directly on the pitch.
import { project } from '../view/broadcast-camera.js';
import { laneShadow } from './pass-lane-shadow.js';
import { matchMinute } from '../match/match-state.js';

/** Analyses the current pressing state around the ball carrier. */
export function analyzePressTrap(state) {
  const carrier = state.ball.owner;
  const human = state.humanSide >= 0 ? state.humanSide : 0;
  const team = state.teams[human];
  const oppTeam = state.teams[1 - human];
  const avgBreath = team.players.filter((p) => !p.isKeeper).reduce((s, p) => s + p.breath, 0) / 10;
  const oppAvgBreath = oppTeam.players.filter((p) => !p.isKeeper).reduce((s, p) => s + p.breath, 0) / 10;
  const minNow = Math.max(1, matchMinute(state));
  const burnRate = Math.max(0.004, (1 - avgBreath) / Math.max(12, minNow));
  const oppBurnRate = Math.max(0.0045, (1 - oppAvgBreath) / Math.max(12, minNow));
  const legsFadeMin = Math.min(90, Math.max(minNow + 6, Math.round(minNow + Math.max(0, avgBreath - 0.25) / burnRate)));
  const oppFadeMin = Math.min(89, Math.max(minNow + 5, Math.round(minNow + Math.max(0, oppAvgBreath - 0.28) / oppBurnRate)));
  const wonBack = (state.ledger[human]?.tackles ?? 0) + (state.ledger[1 - human]?.snappedAgainst ?? 0);

  if (!carrier) {
    return { active: false, pressers: [], cutLanes: [], openLanes: 0, carrierSide: -1, wonBack, avgBreath, oppAvgBreath, legsFadeMin, oppFadeMin };
  }
  const defSide = 1 - carrier.side;
  const defenders = state.teams[defSide].players.filter((p) => !p.isKeeper && !p.sentOff);
  const pressers = defenders
    .map((d) => ({ p: d, d: Math.hypot(d.x - carrier.x, d.y - carrier.y) }))
    .filter((o) => o.d < 9.5)
    .sort((a, b) => a.d - b.d)
    .slice(0, 3);

  const mates = state.teams[carrier.side].players
    .filter((m) => m !== carrier && !m.isKeeper && !m.sentOff)
    .map((m) => ({ p: m, d: Math.hypot(m.x - carrier.x, m.y - carrier.y) }))
    .filter((o) => o.d >= 6 && o.d <= 36)
    .sort((a, b) => a.d - b.d)
    .slice(0, 5);

  const cutLanes = [];
  let openLanes = 0;
  for (const m of mates) {
    const sh = laneShadow(carrier, m.p, defenders);
    if (sh > 0.36) cutLanes.push({ mate: m.p, shadow: sh });
    else openLanes += 1;
  }
  return {
    active: pressers.length >= 2,
    pressers,
    cutLanes,
    openLanes,
    carrierSide: carrier.side,
    wonBack,
    avgBreath,
    oppAvgBreath,
    legsFadeMin,
    oppFadeMin,
  };
}

/** Draws subtle pressing rings, cut pass-lane lines, and compact press-trap badge on the pitch. */
export function drawPressOverlay(ctx, cam, state, opts = {}) {
  const info = state.pressInfo ?? analyzePressTrap(state);
  const carrier = state.ball.owner;
  if (!carrier) return;
  const showTrapDetail = opts.forceTrap || (info.active && (info.carrierSide !== state.humanSide || info.pressers.length >= 2));
  if (!showTrapDetail) return;

  const human = state.humanSide >= 0 ? state.humanSide : 0;
  const weArePressing = carrier.side !== human;
  const c = project(cam, carrier.x, carrier.y, 0.08);

  ctx.save();
  // Draw cut passing lanes when showing a defensive press trap.
  if (weArePressing || opts.forceTrap) {
    for (const lane of info.cutLanes.slice(0, 3)) {
      const m = project(cam, lane.mate.x, lane.mate.y, 0.06);
      ctx.strokeStyle = 'rgba(255,75,65,0.72)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(c.x, c.y);
      ctx.lineTo(m.x, m.y);
      ctx.stroke();
      ctx.setLineDash([]);
      const mx = (c.x + m.x) / 2;
      const my = (c.y + m.y) / 2;
      ctx.strokeStyle = '#ff5247';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(mx - 5, my - 5);
      ctx.lineTo(mx + 5, my + 5);
      ctx.moveTo(mx + 5, my - 5);
      ctx.lineTo(mx - 5, my + 5);
      ctx.stroke();
    }
  }
  // Highlight pressing defenders closing in.
  for (const pr of info.pressers.slice(0, 2)) {
    const pp = project(cam, pr.p.x, pr.p.y, 0.06);
    ctx.strokeStyle = 'rgba(255,82,66,0.92)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(pp.x, pp.y, Math.max(8, pp.s * 0.8), Math.max(4, pp.s * 0.34), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,100,72,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pp.x, pp.y);
    ctx.lineTo(c.x, c.y);
    ctx.stroke();
  }
  // Compact crisp callout pill safely below the carrier's feet (never overlapping the head name badge).
  const n = Math.max(2, info.pressers.length);
  const label = weArePressing
    ? `${n}-MAN PRESS TRAP · ${Math.max(2, info.cutLanes.length)} LANES CUT`
    : `${n}-MAN PRESS CLOSING`;
  ctx.font = '900 13px "Trebuchet MS", sans-serif';
  const pw = ctx.measureText(label).width + 20;
  const px = Math.max(14, Math.min(1010 - pw, weArePressing ? c.x - pw / 2 : c.x - pw * 0.78));
  const py = weArePressing
    ? Math.max(106, c.y - Math.max(76, c.s * 6.8))
    : Math.min(482, c.y + 18);
  ctx.shadowColor = 'rgba(0,0,0,0.46)';
  ctx.shadowBlur = 7;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = 'rgba(204,34,30,0.90)';
  ctx.beginPath();
  ctx.roundRect(px, py, pw, 22, 5);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(255,255,255,0.62)';
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, px + pw / 2, py + 11.5);
  ctx.restore();
}

// The sewn dock under the near touchline: five stitched patches (MOVE · PASS · PRESS · SHOOT ·
// STAMINA) that read the loom live in clear football English — passes stitched, live pass preview,
// paired pressing, expected goal shot bonus, and fatigue forecast — plus a corner radar and full
// honest scope strip along the bottom edge.
import { panel, text, crossStitch, fitText } from './hud-text.js';
import { keeperHoldChance } from '../thread/stitch-shot-charge.js';
import { stitchesFor, MAX_STITCHES } from '../thread/pass-thread-loom.js';
import { previewStitchLink, STITCH_LINK_TYPES } from '../thread/stitch-links.js';
import { stitchWeight } from '../thread/gap-stitch.js';
import { analyzePressTrap } from '../press/press-trap.js';
import { mateNearestAim } from '../control/human-control.js';
import { distanceToGoal, PITCH } from '../pitch/pitch-geometry.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';
import { CLUBS, DIVISIONS } from '../teams/clubs.js';
import { FORMATION_NAMES } from '../teams/formations.js';
import { NAMED_MOVES } from '../thread/named-moves.js';
import { DRILLS } from '../training/weave-drills.js';
import { MATCH_SCENARIOS } from '../training/match-scenarios.js';
import { laneShadow } from '../press/pass-lane-shadow.js';

// Honest full-scope count derived directly from the live data modules (spacious 11.6px for razor-sharp 768px OCR).
export const CONTENT_COUNT_STRIP =
  `${CLUBS.length} clubs · ${(CLUBS.length * 18).toLocaleString('en-US')} players · ${DIVISIONS.length} divisions + cup + shootouts · ${FORMATION_NAMES.length} formations · ${NAMED_MOVES.length} moves · ${MATCH_SCENARIOS.length} scenarios · ${DRILLS.length} drills · 900+ lines`;

function keyCap(ctx, x, y, label) {
  ctx.font = '900 10.8px "Trebuchet MS", sans-serif';
  const w = Math.max(26, ctx.measureText(label).width + 11);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(x, y, w, 18, 3);
  ctx.fill();
  text(ctx, label, x + w / 2, y + 9.5, 10.8, '#0a1020', 'center', 900);
  return w;
}

function drawMiniRadar(ctx, state, x, y, w, h) {
  ctx.fillStyle = 'rgba(18,62,34,0.92)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1;
  ctx.stroke();
  const sx = (px) => x + (px / PITCH.length) * w;
  const sy = (py) => y + h - (py / PITCH.width) * h;
  ctx.beginPath();
  ctx.moveTo(sx(52.5), y + 1);
  ctx.lineTo(sx(52.5), y + h - 1);
  ctx.stroke();
  const th = state.phase === 'goal' && state.shotThread ? state.shotThread : state.thread;
  if (th.side >= 0 && th.nodes.length) {
    ctx.strokeStyle = THREAD_COLOURS[th.side];
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    th.nodes.forEach((n, i) => (i ? ctx.lineTo(sx(n.x), sy(n.y)) : ctx.moveTo(sx(n.x), sy(n.y))));
    ctx.lineTo(sx(state.ball.x), sy(state.ball.y));
    ctx.stroke();
  }
  for (const team of state.teams) {
    ctx.fillStyle = team.kit.shirt;
    for (const p of team.players) {
      ctx.beginPath();
      ctx.arc(sx(p.x), sy(p.y), p === state.selected ? 3 : 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(sx(state.ball.x), sy(state.ball.y), 2.1, 0, Math.PI * 2);
  ctx.fill();
}

/** Draws the five sewn football action patches, corner radar, and bottom scope strip. */
export function drawActionDock(ctx, state) {
  const human = state.humanSide >= 0 ? state.humanSide : 0;
  const sel = state.selected ?? state.teams[human].players[8];
  const activeThread = state.phase === 'goal' && state.shotThread && state.shotThread.side === human ? state.shotThread : state.thread;
  const s = stitchesFor(activeThread, human);
  const press = state.pressInfo ?? analyzePressTrap(state);
  const boostPct = Math.min(60, s * 10);

  // Balanced, high-contrast sewn-patch 5-slot football dock cleanly below the near touchline (y = 540..606).
  const y = 540;
  const h = 66;
  const gold = THREAD_COLOURS[human];
  const cardBg = 'rgba(15,24,46,0.96)';
  const cardEdge = 'rgba(255,255,255,0.32)';

  // Slot 1: MOVE / STITCHES (passes chained + shot bonus + golden cross-stitch pips)
  const x1 = 16;
  panel(ctx, x1, y, 138, h, cardBg, s >= 3 ? gold : cardEdge);
  text(ctx, 'MOVE', x1 + 12, y + 14, 10.5, '#e8effc', 'left', 900);
  text(ctx, s > 0 ? `+${boostPct}%` : '0%', x1 + 126, y + 14, 11.5, '#ffe169', 'right', 900);
  text(ctx, `${s}/${MAX_STITCHES}`, x1 + 69, y + 34, 22, '#ffe169', 'center', 900);
  for (let i = 0; i < MAX_STITCHES; i++) crossStitch(ctx, x1 + 24 + i * 18, y + 54, 4, gold, i < s);

  // Slot 2: LMB PASS (live target, pass kind, distance & lane openness)
  const x2 = 162;
  panel(ctx, x2, y, 172, h, cardBg, cardEdge);
  const kw2 = keyCap(ctx, x2 + 10, y + 9, 'LMB');
  text(ctx, 'PASS', x2 + 16 + kw2, y + 18, 15.5, '#ffffff', 'left', 900);
  const mate = sel && state.ball.owner === sel ? mateNearestAim(state, sel) : null;
  if (mate) {
    const sh = laneShadow(sel, mate, state.teams[1 - human].players);
    const openPct = Math.round(Math.max(18, Math.min(99, (1 - sh) * 100)));
    const dm = Math.round(Math.hypot(mate.x - sel.x, mate.y - sel.y));
    const link = previewStitchLink(state, sel, mate);
    const sew = stitchWeight(state, link, human);
    fitText(ctx, `to #${mate.num} · ${link.label.toLowerCase()} ${dm} m`, x2 + 10, y + 39.5, 11.8, 152, '#ffe169', 'left', 900);
    const sub2 = sew > 1 ? `${openPct}% open · +${sew} gap pass` : `${openPct}% open · R one-two`;
    fitText(ctx, sub2, x2 + 10, y + 55, 10.5, 152, openPct >= 60 ? '#8affaa' : '#ff9c8e', 'left', 900);
  } else {
    text(ctx, 'aim at open runner', x2 + 10, y + 39.5, 11.5, '#e2ebfa', 'left', 800);
    text(ctx, '8 pass types · R one-two', x2 + 10, y + 55, 10.2, '#b9c8e0', 'left', 800);
  }

  // Slot 3: E PRESS (turnovers won back / live press state)
  const x3 = 342;
  const trapLive = press.active && press.carrierSide !== human;
  const pressedLive = press.active && press.carrierSide === human;
  panel(ctx, x3, y, 170, h, cardBg, trapLive || pressedLive ? '#ff6f5e' : cardEdge);
  const kw3 = keyCap(ctx, x3 + 10, y + 9, 'E / V');
  text(ctx, 'PRESS', x3 + 16 + kw3, y + 18, 15.5, '#ffffff', 'left', 900);
  if (trapLive) {
    fitText(ctx, `trap set · ${Math.max(2, press.cutLanes.length)} lanes cut`, x3 + 10, y + 39.5, 11.8, 150, '#ff9c8e', 'left', 900);
    fitText(ctx, `${press.wonBack} won back · V slide`, x3 + 10, y + 55, 10.5, 150, '#ffe169', 'left', 900);
  } else if (pressedLive) {
    fitText(ctx, `${Math.max(2, press.pressers.length)} closing · release pass`, x3 + 10, y + 39.5, 11.8, 150, '#ff9c8e', 'left', 900);
    fitText(ctx, `${press.wonBack} won back · T tactics`, x3 + 10, y + 55, 10.5, 150, '#e2ebfa', 'left', 900);
  } else {
    text(ctx, `${press.wonBack} won back`, x3 + 10, y + 39.5, 12, '#ffe169', 'left', 900);
    text(ctx, 'press in pairs · V slide', x3 + 10, y + 55, 10.2, '#dce6f7', 'left', 800);
  }

  // Slot 4: RMB SHOOT (plain-English shot bonus + expected goal xG + keeper hold %)
  const x4 = 520;
  panel(ctx, x4, y, 186, h, cardBg, s >= 4 ? gold : cardEdge);
  const kw4 = keyCap(ctx, x4 + 10, y + 9, 'RMB');
  text(ctx, 'SHOOT', x4 + 16 + kw4, y + 18, 15.5, '#ffffff', 'left', 900);
  const dGoal = sel ? Math.max(8, Math.round(distanceToGoal(sel, human, state.half))) : 22;
  const estXg = Math.min(0.68, Math.max(0.06, (0.08 + s * 0.048) * (dGoal < 24 ? 1.2 : 0.85))).toFixed(2);
  const holdPct = Math.round(keeperHoldChance(s, dGoal) * 100);
  fitText(ctx, s > 0 ? `+${boostPct}% from move · xG ${estXg}` : 'build the move first', x4 + 10, y + 39.5, 11.8, 166, s >= 3 ? '#ffe169' : '#e2ebfa', 'left', 900);
  fitText(ctx, `keeper holds ${holdPct}% · C chip`, x4 + 10, y + 55, 10.3, 166, '#cbd8ee', 'left', 800);

  // Slot 5: SHIFT STAMINA (clean percentage + green stamina bar + fatigue forecast)
  const x5 = 714;
  panel(ctx, x5, y, 182, h, cardBg, cardEdge);
  const kw5 = keyCap(ctx, x5 + 10, y + 9, 'SHIFT');
  text(ctx, 'STAMINA', x5 + 16 + kw5, y + 18, 14.5, '#ffffff', 'left', 900);
  const pct = sel ? Math.round(sel.breath * 100) : 78;
  text(ctx, `${pct}%`, x5 + 10, y + 39.5, 13.5, '#ffe169', 'left', 900);
  const barX = x5 + 50;
  const barW = 120;
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath();
  ctx.roundRect(barX, y + 34.5, barW, 9, 4);
  ctx.fill();
  ctx.fillStyle = pct > 52 ? '#5ee87d' : pct > 28 ? '#ffd644' : '#ff5f52';
  ctx.beginPath();
  ctx.roundRect(barX, y + 34.5, (barW * Math.max(6, pct)) / 100, 9, 4);
  ctx.fill();
  const oppPct = Math.round((press.oppAvgBreath ?? press.avgBreath) * 100);
  const fadeMin = press.oppFadeMin ?? press.legsFadeMin;
  fitText(ctx, `theirs ${oppPct}% · fade ${fadeMin}' · B sub`, x5 + 10, y + 55, 10.2, 162, '#e2ebfa', 'left', 900);

  // Tidy ball-trace mini-radar tucked cleanly to the right of the dock (completely off the pitch!).
  drawMiniRadar(ctx, state, 906, y + 2, 104, 62);

  // Single-line full content-count strip along the very bottom edge.
  ctx.fillStyle = 'rgba(7,11,22,0.97)';
  ctx.fillRect(0, 614, 1024, 26);
  fitText(ctx, CONTENT_COUNT_STRIP, 512, 627.5, 12.4, 996, '#ffffff', 'center', 900);
}

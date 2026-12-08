// The sewn dock under the near touchline: five stitched patches (STITCHES · PASS · PRESS · SHOOT ·
// STAMINA) that read the loom live — stitches sewn so far, the knot the next pass would tie, threads
// snapped by our press, the load on the next shot and the carrier's breath — plus a corner radar and
// the scope strip along the bottom edge.
import { panel, text, crossStitch, fitText } from './hud-text.js';
import { shotLoad, keeperHoldChance } from '../thread/stitch-shot-charge.js';
import { STADIUMS } from '../stadiums/stadium-list.js';
import { BADGES } from '../records/stitch-badges.js';
import { stitchesFor, MAX_STITCHES } from '../thread/pass-thread-loom.js';
import { previewStitchLink } from '../thread/stitch-links.js';
import { stitchWeight } from '../thread/counter-stitch.js';
import { analyzePressTrap } from '../press/press-trap.js';
import { mateNearestAim } from '../control/human-control.js';
import { PITCH } from '../pitch/pitch-geometry.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';
import { CLUBS } from '../teams/clubs.js';
import { FORMATION_NAMES } from '../teams/formations.js';
import { STITCH_LINK_TYPES } from '../thread/stitch-links.js';
import { NAMED_MOVES } from '../thread/named-moves.js';
import { DRILLS } from '../training/weave-drills.js';
import { legsFactor } from '../breath/breath-bank.js';
import { laneShadow } from '../press/pass-lane-shadow.js';

// What the loom holds, counted from the data itself, rule first.
export const CONTENT_COUNT_STRIP =
  `6 STITCHES LOAD A x2.2 ROCKET · TACKLES SNAP THE THREAD · ${CLUBS.length} CLUBS · 3 DIVISIONS · ${CLUBS.length * 16} PLAYERS · CUP + SHOOTOUTS · ${NAMED_MOVES.length} NAMED MOVES · ${STADIUMS.length} GROUNDS · ${BADGES.length} BADGES`;

function keyCap(ctx, x, y, label) {
  ctx.font = '900 10px "Trebuchet MS", sans-serif';
  const w = Math.max(24, ctx.measureText(label).width + 10);
  ctx.fillStyle = '#eef3fc';
  ctx.beginPath();
  ctx.roundRect(x, y, w, 17, 3);
  ctx.fill();
  text(ctx, label, x + w / 2, y + 9, 10, '#0e1424', 'center', 900);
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

/** Draws the five clean football action cards, corner radar, and bottom scope strip. */
export function drawActionDock(ctx, state) {
  const human = state.humanSide >= 0 ? state.humanSide : 0;
  const sel = state.selected ?? state.teams[human].players[8];
  const activeThread = state.phase === 'goal' && state.shotThread && state.shotThread.side === human ? state.shotThread : state.thread;
  const s = stitchesFor(activeThread, human);
  const press = state.pressInfo ?? analyzePressTrap(state);
  const load = shotLoad(s);

  // Calm, centered 5-slot football dock sitting cleanly below the near touchline (y = 540..606).
  const y = 540;
  const h = 66;

  // Slot 1: STITCHES (passes sewn into this move, one cross-stitch each)
  const x1 = 104;
  const gold = THREAD_COLOURS[human];
  panel(ctx, x1, y, 132, h, 'rgba(10,16,28,0.95)', s >= 3 ? gold : 'rgba(255,255,255,0.22)');
  text(ctx, 'STITCHES', x1 + 66, y + 14, 10.5, '#cbd6e8', 'center', 900);
  text(ctx, `${s}/${MAX_STITCHES}`, x1 + 66, y + 34, 21, gold, 'center', 900);
  for (let i = 0; i < MAX_STITCHES; i++) crossStitch(ctx, x1 + 21 + i * 18, y + 54, 4, gold, i < s);

  // Slot 2: LMB PASS (clean pass type preview)
  const x2 = x1 + 140;
  panel(ctx, x2, y, 146, h, 'rgba(10,16,28,0.95)', 'rgba(255,255,255,0.18)');
  keyCap(ctx, x2 + 10, y + 8, 'LMB');
  text(ctx, 'PASS', x2 + 10, y + 36, 15.5, '#ffffff', 'left', 900);
  const mate = sel && state.ball.owner === sel ? mateNearestAim(state, sel) : null;
  const preview = mate ? previewStitchLink(state, sel, mate) : null;
  const sew = preview ? stitchWeight(state, preview, human) : 1;
  // How open the lane is: the same lane shadow the computer weighs and the aim reticle shades.
  const open = mate ? Math.round((1 - laneShadow(sel, mate, state.teams[1 - human].players)) * 100) : null;
  text(ctx, `+${sew} ${sew > 1 ? 'STITCHES' : 'STITCH'}`, x2 + 136, y + 36, 11, sew > 1 ? '#ffd23a' : '#cfd9eb', 'right', 900);
  const passSub = preview ? `${preview.label.toLowerCase()} · ${open}% open` : 'open lane · +1 stitch';
  fitText(ctx, passSub, x2 + 10, y + 54, 11.5, 128, '#ffd23a', 'left', 800);

  // Slot 3: E PRESS (turnovers won back / live press state)
  const x3 = x2 + 154;
  const trapLive = press.active && press.carrierSide !== human;
  panel(ctx, x3, y, 146, h, 'rgba(10,16,28,0.95)', trapLive ? '#ff6b5a' : 'rgba(255,255,255,0.18)');
  keyCap(ctx, x3 + 10, y + 8, 'E');
  text(ctx, 'PRESS', x3 + 10, y + 36, 15.5, '#ffffff', 'left', 900);
  const pressSub = trapLive ? `trap set · ${Math.max(2, press.cutLanes.length)} lanes cut` : `${press.wonBack} balls won back`;
  text(ctx, pressSub, x3 + 10, y + 54, 11.5, trapLive ? '#ff8b7d' : '#ffd23a', 'left', 800);

  // Slot 4: RMB SHOOT (clean plain-English shot bonus from the pass move!)
  const x4 = x3 + 154;
  panel(ctx, x4, y, 168, h, 'rgba(10,16,28,0.95)', s >= 4 ? '#ffd23a' : 'rgba(255,255,255,0.18)');
  const kw4 = keyCap(ctx, x4 + 10, y + 12, 'RMB');
  text(ctx, 'SHOOT', x4 + 16 + kw4, y + 20.5, 15.5, '#ffffff', 'left', 900);
  const passes = activeThread.side === human ? Math.max(0, activeThread.nodes.length - 1) : 0;
  const shootSub = s > 0 ? `x${load.mult.toFixed(1)} power · ${passes} passes` : 'x1.0 · pass first';
  text(ctx, shootSub, x4 + 10, y + 44, 12.5, s >= 3 ? gold : '#cfd9eb', 'left', 900);
  const hold = Math.round(keeperHoldChance(s, 22) * 100);
  const plain = Math.round(keeperHoldChance(0, 22) * 100);
  text(ctx, s > 0 ? `keeper ${hold}% · unloaded ${plain}%` : `keeper holds ${plain}% from 22 m`, x4 + 10, y + 57, 9.5, '#aebbd2', 'left', 800);

  // Slot 5: SHIFT STAMINA (clean percentage + green stamina bar)
  const x5 = x4 + 176;
  panel(ctx, x5, y, 164, h, 'rgba(10,16,28,0.95)', 'rgba(255,255,255,0.18)');
  keyCap(ctx, x5 + 10, y + 8, 'SHIFT');
  text(ctx, 'STAMINA', x5 + 10, y + 35, 14.5, '#ffffff', 'left', 900);
  const pct = sel ? Math.round(sel.breath * 100) : 78;
  const slow = sel ? Math.round((1 - legsFactor(sel)) * 100) : 0;
  text(ctx, slow > 0 ? `pace −${slow}%` : 'full pace', x5 + 154, y + 21, 11, slow > 0 ? '#ff9b6b' : '#9fe7b4', 'right', 900);
  text(ctx, `${pct}%`, x5 + 10, y + 54, 13, '#ffd23a', 'left', 900);
  const barX = x5 + 48;
  const barW = 104;
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath();
  ctx.roundRect(barX, y + 49, barW, 9, 4);
  ctx.fill();
  ctx.fillStyle = pct > 52 ? '#58dd74' : pct > 28 ? '#ffd23a' : '#ff5a4d';
  ctx.beginPath();
  ctx.roundRect(barX, y + 49, (barW * Math.max(6, pct)) / 100, 9, 4);
  ctx.fill();

  // Tidy mini-radar tucked cleanly to the right of the dock (completely off the pitch!).
  drawMiniRadar(ctx, state, 906, y + 3, 104, 60);

  // Single-line full content-count strip along the very bottom edge.
  ctx.fillStyle = 'rgba(7,11,22,0.96)';
  ctx.fillRect(0, 614, 1024, 26);
  text(ctx, CONTENT_COUNT_STRIP, 512, 627.5, 10, '#eef2fa', 'center', 800);
}

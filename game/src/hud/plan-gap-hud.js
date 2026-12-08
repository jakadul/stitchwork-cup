// Two rule cards over the stands, either side of the scoreboard, so they never cover the grass.
// Left: how the loom loads a shot, in the game's real numbers. Right: the plan the other side is
// defending with and the one link that finds its gap (a gap stitch sews two, gap-stitch.js).
import { panel, text, fitText, kitChip } from './hud-text.js';
import { planGap, gapStitchesFound, GAP_STITCHES } from '../thread/gap-stitch.js';
import { STITCH_LINKS } from '../thread/stitch-links.js';
import { MAX_STITCHES } from '../thread/pass-thread-loom.js';
import { shotLoad } from '../thread/stitch-shot-charge.js';
import { FRAY_EVERY } from '../thread/fray-on-hold.js';
import { tacticFor } from '../ai/team-tactics.js';

const Y = 8;
const W = 236;
const H = 88;
const LEFT_X = 8;
const RIGHT_X = 1024 - 8 - W;

function pill(ctx, label, x, y, bg, fg) {
  ctx.font = '900 10px "Trebuchet MS", sans-serif';
  const w = ctx.measureText(label).width + 12;
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(x, y - 8, w, 16, 3);
  ctx.fill();
  ctx.strokeStyle = '#ffd23a';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + 0.5, 10, fg, 'center', 900);
  return w;
}

/** The loom card teaches the rule at the start of each half, then folds away to leave the stands clear. */
export const LOOM_CARD_SECONDS = 4 * 60;

export function loomCardUp(state) {
  return state.clock < LOOM_CARD_SECONDS || !!state.scenario || !!state.drill;
}

/** Left card: the loom's rules with their numbers. */
export function drawLoomRules(ctx, state) {
  const x = LEFT_X;
  panel(ctx, x, Y, W, H, 'rgba(9,14,28,0.9)', 'rgba(255,210,58,0.7)');
  text(ctx, 'HOW A SHOT LOADS', x + 12, Y + 16, 10.5, '#ffd23a', 'left', 900);
  const rows = [
    ['EACH PASS', '+1 STITCH', `GAP PASS +${GAP_STITCHES}`],
    [`${MAX_STITCHES} STITCHES`, `= ${shotLoad(MAX_STITCHES).label}`, ''],
    ['LOSE THE BALL', 'BACK TO ZERO', ''],
    [`HOLD IT ${FRAY_EVERY} s`, 'LOSE A STITCH', ''],
  ];
  rows.forEach(([a, b, c], i) => {
    const ry = Y + 32 + i * 14.5;
    ctx.font = '900 10px "Trebuchet MS", sans-serif';
    const wa = ctx.measureText(a).width;
    text(ctx, a, x + 12, ry, 10, '#ffffff', 'left', 900);
    text(ctx, b, x + 17 + wa, ry, 10, i === 2 ? '#ff8d7a' : '#9fe7b4', 'left', 900);
    if (c) text(ctx, c, x + W - 12, ry, 10, '#ffd23a', 'right', 900);
  });
}

/** Right card: their plan, the gap it leaves, and how often you have found it. */
export function drawPlanGap(ctx, state) {
  const human = state.humanSide >= 0 ? state.humanSide : 0;
  const them = 1 - human;
  const team = state.teams[them];
  const gap = planGap(state, them);
  const link = STITCH_LINKS[gap.link];
  const x = RIGHT_X;
  panel(ctx, x, Y, W, H, 'rgba(9,14,28,0.9)', 'rgba(255,255,255,0.3)');
  kitChip(ctx, x + 12, Y + 8, 8, 14, team.kit);
  fitText(ctx, `${team.club.name.split(' ')[0].toUpperCase()} DEFEND · ${gap.plan}`, x + 26, Y + 16, 10.5, W - 38, '#ffffff', 'left', 900);
  fitText(ctx, gap.shape, x + 12, Y + 31, 9.5, W - 24, '#aebbd2', 'left', 800);
  text(ctx, 'THEIR GAP:', x + 12, Y + 47, 10.5, '#ffd23a', 'left', 900);
  const pw = pill(ctx, link.label, x + 80, Y + 47, link.bg, link.fg);
  text(ctx, `= ${GAP_STITCHES} STITCHES`, x + 86 + pw, Y + 47, 10.5, '#ffd23a', 'left', 900);
  fitText(ctx, gap.gap, x + 12, Y + 62, 9.5, W - 24, '#cfd9eb', 'left', 800);
  const sewn = gapStitchesFound(state, human);
  const mine = tacticFor(state, human).name;
  fitText(ctx, `FOUND ${sewn}× · YOU PLAY ${mine} (T)`, x + 12, Y + 77, 9.5, W - 24, sewn > 0 ? '#7dffa0' : '#8fa0bd', 'left', 900);
}

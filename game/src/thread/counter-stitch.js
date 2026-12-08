// THE COUNTER-STITCH. Every plan a side defends with leaves one gap, and the stitch link that finds it
// sews two stitches instead of one:
//   HIGH PRESS  line 8 m up, a second man on the ball  -> THROUGH: the grass behind their high line
//   LOW BLOCK   sits 8 m deep, presses in its own half  -> SWITCH: the far flank the block leaves
//   WEAVE       patient, short, holds its shape         -> WALL: first time, round the man who steps in
//   DIRECT      long balls, one presser at a time       -> ONE-TWO: give and go past the lone presser
// So the same six-stitch rocket can be loaded in four passes instead of six, if you read their plan.
// The pass picker, the dock's pass preview and the plan panel all read the gap from here.
import { tacticFor } from '../ai/team-tactics.js';

export const COUNTER_STITCHES = 2;

export const PLAN_GAPS = {
  'HIGH PRESS': { link: 'THROUGH', shape: 'LINE 8 m UP · 2 MEN ON THE BALL', gap: 'THE GRASS BEHIND THEIR HIGH LINE' },
  'LOW BLOCK': { link: 'SWITCH', shape: 'SITS 8 m DEEP · PRESSES AT HOME', gap: 'THE FAR FLANK THEIR BLOCK LEAVES' },
  WEAVE: { link: 'WALL', shape: 'PATIENT · SHORT · HOLDS ITS SHAPE', gap: 'FIRST TIME, ROUND THE MAN WHO STEPS IN' },
  DIRECT: { link: 'ONE-TWO', shape: 'LONG BALLS · ONE PRESSER AT A TIME', gap: 'GIVE AND GO PAST THE LONE PRESSER' },
};

/** The plan `defendingSide` is playing and the link that unpicks it. */
export function planGap(state, defendingSide) {
  const plan = tacticFor(state, defendingSide).name;
  return { plan, ...(PLAN_GAPS[plan] ?? PLAN_GAPS.WEAVE) };
}

/** Stitches a completed link sews for `attackingSide`: two when it finds the defending plan's gap. */
export function stitchWeight(state, link, attackingSide) {
  if (!link || attackingSide < 0) return 1;
  return planGap(state, 1 - attackingSide).link === link.id ? COUNTER_STITCHES : 1;
}

/** Counter-stitches a side has sewn this match (kept on the thread ledger). */
export function countersSewn(state, side) {
  return (state.ledger && state.ledger[side] && state.ledger[side].counters) || 0;
}

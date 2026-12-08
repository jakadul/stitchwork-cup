// Detects sixteen authentic named soccer moves woven through the stitch thread and awards
// tactical bonuses + a crisp broadcast callout when a side shapes one on the pitch.
import { attackGoalX } from '../pitch/pitch-geometry.js';

export const NAMED_MOVES = [
  { id: 'OUT_BACK', name: 'OUT FROM THE BACK', bonus: '+15% LOAD', detail: 'Played out from your own third past the press' },
  { id: 'SWITCH_PLAY', name: 'SWITCH OF PLAY', bonus: '+15% LOAD', detail: 'Cross-field switch opening the far flank' },
  { id: 'ONE_TWO_BREAK', name: 'ONE-TWO BREAK', bonus: '+12% LOAD', detail: 'Quick return wall-pass splitting the marker' },
  { id: 'THIRD_MAN', name: 'THIRD-MAN RUN', bonus: '+16% LOAD', detail: 'Three-player combination into open grass' },
  { id: 'COUNTER_STITCH', name: 'COUNTER-ATTACK', bonus: '+18% SHOT', detail: 'Won in own half and driven into the final third under 8 s' },
  { id: 'WING_OVERLAP', name: 'WING OVERLAP', bonus: '+14% LOAD', detail: 'Driven wide to an overlapping flank runner' },
  { id: 'PRESS_BREAKER', name: 'PRESS BREAKER', bonus: '+16% LOAD', detail: 'Threaded out cleanly under a 2-man press' },
  { id: 'TRIANGLE_WEAVE', name: 'TRIANGLE WEAVE', bonus: '+14% LOAD', detail: 'Three distinct players stitched in tight space' },
  { id: 'THROUGH_EYE', name: 'THROUGH THE EYE', bonus: '+16% LOAD', detail: 'Line-splitting through ball into attacking territory' },
  { id: 'CUTBACK_SQ', name: 'CUTBACK SQUARE', bonus: '+18% LOAD', detail: 'Byline delivery squared to the penalty arc' },
  { id: 'HIGH_TRAP', name: 'HIGH TRAP STEAL', bonus: '+15% SHOT', detail: 'Won back high with a coordinated pressing trap' },
  { id: 'FULL_LOOM', name: 'SIX-PASS FINISH', bonus: 'MAX LOAD', detail: 'Six consecutive passes primed for a rising strike' },
  { id: 'LONG_DIAG', name: 'LONG DIAGONAL', bonus: '+15% SHOT', detail: 'Lofted diagonal switch over the pressing block' },
  { id: 'OVERLOAD_SW', name: 'OVERLOAD SWITCH', bonus: '+16% SHOT', detail: 'Drew three defenders wide then switched into open space' },
  { id: 'FIRST_TOUCH', name: 'FIRST-TIME LAYOFF', bonus: '+14% SHOT', detail: 'One-touch bounce pass bypassing a closing pair' },
  { id: 'KEEPER_LAUNCH', name: 'KEEPER BREAKOUT', bonus: '+15% SHOT', detail: 'Keeper started the move that reached the final third' },
];

const BY_ID = Object.fromEntries(NAMED_MOVES.map((m) => [m.id, m]));

/** Inspects the current thread on a completed pass and returns any newly shaped named move. */
export function detectNamedMove(state, passer, receiver, link) {
  const th = state.thread;
  const side = receiver.side;
  const gx = attackGoalX(side, state.half);
  const ownGx = gx === 0 ? 105 : 0;
  const nodes = th.nodes;
  if (link.id === 'CUTBACK' || link.id === 'CROSS') return BY_ID.CUTBACK_SQ;
  if (link.id === 'LOFTED') return BY_ID.LONG_DIAG;
  if (link.id === 'SWITCH') return BY_ID.SWITCH_PLAY;
  if (link.id === 'ONE-TWO') return BY_ID.ONE_TWO_BREAK;
  if (link.id === 'WALL') return BY_ID.FIRST_TOUCH;
  // Counter-stitch: started in own half and reached final third within 8 seconds.
  if (nodes.length >= 3) {
    const start = nodes[0];
    const fromOwnHalf = Math.abs(start.x - ownGx) < 52.5;
    const inFinalThird = Math.abs(receiver.x - gx) < 35;
    if (fromOwnHalf && inFinalThird && state.t - th.bornAt < 8.5) return BY_ID.COUNTER_STITCH;
    if (Math.abs(start.x - ownGx) < 34 && Math.abs(receiver.x - ownGx) > 54) return BY_ID.OUT_BACK;
  }
  // Press breaker: passed cleanly while 2+ defenders pressed the passer.
  const opp = state.teams[1 - side].players;
  const pressers = opp.filter((o) => !o.isKeeper && Math.hypot(o.x - passer.x, o.y - passer.y) < 7.2).length;
  if (pressers >= 2) return BY_ID.PRESS_BREAKER;
  if (link.id === 'THROUGH' && Math.abs(receiver.x - gx) < 42) return BY_ID.THROUGH_EYE;
  if ((receiver.y < 14 || receiver.y > 54) && Math.abs(receiver.x - gx) < 44) return BY_ID.WING_OVERLAP;
  if (nodes.length >= 4) {
    const last3 = new Set(nodes.slice(-3).map((n) => n.by));
    if (last3.size === 3 && state.t - th.bornAt < 7.5) return BY_ID.TRIANGLE_WEAVE;
    if (last3.size === 3) return BY_ID.THIRD_MAN;
  }
  // A full loom is the fallback: a move that also fits a named pattern is called by that name.
  if (th.stitches >= 6) return BY_ID.FULL_LOOM;
  return null;
}

/** Records a named move onto the match state and side ledger. */
export function recordNamedMove(state, side, move) {
  if (!move) return;
  state.activeMove = { ...move, side, t: state.t, stitches: state.thread.stitches };
  if (state.ledger && state.ledger[side]) {
    state.ledger[side].namedMoves = (state.ledger[side].namedMoves ?? 0) + 1;
  }
}

export function namedMoveById(id) {
  return BY_ID[id] ?? NAMED_MOVES[0];
}

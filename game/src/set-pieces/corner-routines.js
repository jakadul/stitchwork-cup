// Corner routines: before a corner the taking side picks one of three, read off its players and its
// instructions. SHORT rolls it to a man nearby and keeps the thread going (a corner is a stitch like
// any pass); NEAR POST whips it at the front post for an AERIAL man; FAR POST floats it beyond the
// keeper. The routine decides which zone of the box the cross looks for.
import { attackGoalX, PITCH } from '../pitch/pitch-geometry.js';
import { tacticFor } from '../ai/team-tactics.js';
import { pushTicker } from '../match/match-state.js';

export const ROUTINES = {
  SHORT: { label: 'SHORT CORNER', aimDepth: null },
  'NEAR POST': { label: 'NEAR POST', aimDepth: 6, nearSide: true },
  'FAR POST': { label: 'FAR POST', aimDepth: 8, nearSide: false },
};

/** Picks the routine for a corner taken by `taker`. */
export function pickRoutine(state, taker) {
  const team = state.teams[taker.side];
  const shortMan = team.players.find((m) => m !== taker && !m.isKeeper && !m.sentOff && Math.hypot(m.x - taker.x, m.y - taker.y) < 12);
  if (shortMan && tacticFor(state, taker.side).name === 'WEAVE') return { name: 'SHORT', target: shortMan };
  const aerial = team.players.some((m) => m.trait === 'AERIAL' && !m.sentOff);
  return { name: aerial ? 'NEAR POST' : 'FAR POST', target: null };
}

/** The spot in the box the routine aims for. */
export function routineSpot(state, taker, name) {
  const r = ROUTINES[name];
  const gx = attackGoalX(taker.side, state.half);
  const dir = gx === PITCH.length ? -1 : 1;
  const takerTop = taker.y < PITCH.centreSpot.y;
  const nearY = PITCH.centreSpot.y + (takerTop ? -2.5 : 2.5);
  const farY = PITCH.centreSpot.y + (takerTop ? 4 : -4);
  return { x: gx + dir * r.aimDepth, y: r.nearSide ? nearY : farY };
}

/** Announces the routine on the ticker. */
export function callRoutine(state, taker, name) {
  state.restart.routine = name;
  pushTicker(state, `CORNER · ${ROUTINES[name].label}`, taker.side);
}

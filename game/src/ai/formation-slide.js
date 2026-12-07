// Shape: each player's formation anchor slides with the ball, up the pitch when his side has it and
// back toward his own goal when it does not, and squeezes toward the ball's touchline.
import { PITCH, attackGoalX } from '../pitch/pitch-geometry.js';
import { tacticFor } from './team-tactics.js';

/** u (0 own goal .. 1 opponent goal) of a point for a side in this half. */
export function progressOf(point, side, half) {
  const gx = attackGoalX(side, half);
  return gx === PITCH.length ? point.x / PITCH.length : 1 - point.x / PITCH.length;
}

function toWorld(u, v, side, half) {
  const gx = attackGoalX(side, half);
  const x = gx === PITCH.length ? u * PITCH.length : PITCH.length - u * PITCH.length;
  const y = gx === PITCH.length ? v * PITCH.width : PITCH.width - v * PITCH.width;
  return { x, y };
}

/** The bare formation spot, pushed up by `push` (fraction of the pitch). */
export function anchorFor(p, half, push) {
  return toWorld(p.slot.u + push, p.slot.v, p.side, half);
}

/** Where a player wants to stand right now, given the ball and who has it. */
export function shapeSpot(p, state) {
  const ball = state.ball;
  const half = state.half;
  const owner = ball.owner;
  const inPossession = owner ? owner.side === p.side : ball.lastKick?.by?.side === p.side;
  const ballU = progressOf(ball, p.side, half);
  let u = p.slot.u + (ballU - 0.45) * 0.5;
  if (inPossession) u += p.role === 'FW' ? 0.12 : p.role === 'MF' ? 0.08 : 0.05;
  else u -= p.role === 'FW' ? 0.02 : 0.06;
  u += tacticFor(state, p.side).lineShift;
  const maxU = p.role === 'DF' ? 0.66 : p.role === 'MF' ? 0.84 : 0.9;
  u = Math.max(0.06, Math.min(maxU, u));
  // Squeeze toward the ball's side of the pitch, less for wide players so the width stays.
  const ballV = progressV(ball, p.side, half);
  const squeeze = inPossession ? 0.22 : 0.38;
  const v = Math.max(0.05, Math.min(0.95, p.slot.v + (ballV - 0.5) * squeeze));
  return toWorld(u, v, p.side, half);
}

function progressV(point, side, half) {
  const gx = attackGoalX(side, half);
  return gx === PITCH.length ? point.y / PITCH.width : 1 - point.y / PITCH.width;
}

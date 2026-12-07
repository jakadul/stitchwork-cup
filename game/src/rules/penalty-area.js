// The two penalty areas: a foul by a defender inside his own box is a penalty, not a free kick.
import { attackGoalX, PITCH } from '../pitch/pitch-geometry.js';

/** True when (x, y) is inside the box that `attackingSide` attacks. */
export function inAttackingBox(x, y, attackingSide, half) {
  const gx = attackGoalX(attackingSide, half);
  const halfW = PITCH.boxWidth / 2;
  return Math.abs(x - gx) <= PITCH.boxDepth && Math.abs(y - PITCH.centreSpot.y) <= halfW;
}

/** The penalty spot in front of the goal `attackingSide` attacks. */
export function penaltySpot(attackingSide, half) {
  const gx = attackGoalX(attackingSide, half);
  return { x: gx === 0 ? PITCH.penaltySpot : PITCH.length - PITCH.penaltySpot, y: PITCH.centreSpot.y };
}

/** The restart a foul on `carrier` earns: a penalty in the box, otherwise a free kick on the spot. */
export function foulRestart(state, carrier) {
  if (inAttackingBox(carrier.x, carrier.y, carrier.side, state.half)) {
    return { kind: 'PENALTY', side: carrier.side, spot: penaltySpot(carrier.side, state.half) };
  }
  return { kind: 'FREE KICK', side: carrier.side, spot: { x: carrier.x, y: carrier.y } };
}

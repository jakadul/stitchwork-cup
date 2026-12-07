// Advantage: when a carrier is fouled but keeps the ball going forward with room, the referee waves play
// on. The thread is not broken by the whistle that never came, so a fouled move can still load a shot.
import { progressOf } from '../ai/formation-slide.js';
import { roomAround } from '../press/pass-lane-shadow.js';

/** True when the referee should play advantage on this foul. */
export function playsAdvantage(state, carrier, presser, result) {
  if (result !== 'missed') return false; // the carrier lost the ball: no advantage to give
  if (progressOf(carrier, carrier.side, state.half) < 0.55) return false;
  const others = state.teams[1 - carrier.side].players.filter((p) => p !== presser);
  return roomAround(carrier, others) > 5.5;
}

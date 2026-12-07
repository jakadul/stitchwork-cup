// Offside: a pass played to a teammate who stands beyond the second-last defender, ahead of the ball and
// in the opponents' half is flagged when he receives it. The stitch it would have made is unpicked: an
// offside run never adds to the thread, and the defending side restarts with a free kick.
import { attackDir, PITCH } from '../pitch/pitch-geometry.js';

/** The x of the offside line a side attacking along `dir` must stay behind. */
export function offsideLineX(state, attackingSide) {
  const dir = attackDir(attackingSide, state.half);
  const xs = state.teams[1 - attackingSide].players.filter((p) => !p.sentOff).map((p) => p.x * dir);
  xs.sort((a, b) => b - a);
  const secondLast = xs[1] ?? xs[0];
  return secondLast * dir;
}

/** True when `mate` is offside at the moment `kicker` passes to him. */
export function isOffsidePass(state, kicker, mate) {
  if (state.restart && state.restart.kind !== 'FREE KICK') return false; // no offside from a throw, corner or goal kick
  const dir = attackDir(kicker.side, state.half);
  const ballX = state.ball.x * dir;
  const halfway = PITCH.centreSpot.x * dir;
  const m = mate.x * dir;
  if (m <= halfway) return false;
  if (m <= ballX) return false;
  return m > offsideLineX(state, kicker.side) * dir + 0.3;
}

/** How far (metres) a player is behind the line: positive is onside room, negative is offside. */
export function onsideRoom(state, p) {
  const dir = attackDir(p.side, state.half);
  return offsideLineX(state, p.side) * dir - p.x * dir;
}

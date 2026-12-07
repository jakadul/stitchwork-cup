// The counter: when a side snaps a thread or wins the ball in its own half, it breaks for six seconds.
// Its forwards and wide men sprint into the channels, and the carrier looks forward first. A thread
// snapped deep is the best chance to score against a side that has pushed up to weave.
import { attackDir, attackGoalX, PITCH } from '../pitch/pitch-geometry.js';
import { progressOf } from './formation-slide.js';
import { emit } from '../match/match-events.js';

export const COUNTER_SECONDS = 6;

/** Starts a counter for `winner`'s side if he won the ball in his own half. */
export function maybeCounter(state, winner) {
  if (progressOf(winner, winner.side, state.half) > 0.5) return false;
  state.counter = { side: winner.side, until: state.t + COUNTER_SECONDS };
  emit(state, 'counter', { side: winner.side, name: winner.name });
  return true;
}

export function onCounter(state, side) {
  return !!state.counter && state.counter.side === side && state.t < state.counter.until;
}

/** Where a breaking player runs: forwards to the channels either side of the centre-backs. */
export function counterRunSpot(p, state) {
  const dir = attackDir(p.side, state.half);
  const gx = attackGoalX(p.side, state.half);
  const lane = p.slot.v < 0.35 ? -11 : p.slot.v > 0.65 ? 11 : 0;
  const depth = p.role === 'FW' ? 16 : 26;
  return { x: gx - dir * depth, y: Math.max(4, Math.min(PITCH.width - 4, PITCH.centreSpot.y + lane * (p.side === 0 ? 1 : -1))) };
}

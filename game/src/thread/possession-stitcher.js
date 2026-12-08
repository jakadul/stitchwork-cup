// Decides what each change of possession does to the thread: a teammate receiving a pass stitches it
// with a classified stitch-link type and checks for named team moves; an opponent intercepting or
// tackling snaps it.
import { addStitch, cutThread } from './pass-thread-loom.js';
import { classifyStitchLink } from './stitch-links.js';
import { stitchWeight } from './counter-stitch.js';
import { detectNamedMove, recordNamedMove } from './named-moves.js';

/**
 * Called whenever a player gains the ball. `kick` is the last kick (who struck it and how).
 * Returns an event for the ticker and the crowd: { kind: 'stitch'|'snap'|'keep', stitches, link, move, snapped }.
 */
export function stitchOnReceive(state, receiver, kick) {
  const thread = state.thread;
  const clock = state.t;
  if (kick && kick.kind === 'pass' && kick.by && kick.by.side === receiver.side && kick.by !== receiver) {
    const link = classifyStitchLink(state, kick.by, receiver, kick);
    const weight = stitchWeight(state, link, receiver.side);
    const n = addStitch(thread, kick.by, receiver, clock, link, weight);
    if (state.ledger && state.ledger[receiver.side]) {
      const led = state.ledger[receiver.side];
      const links = led.links ?? (led.links = {});
      links[link.id] = (links[link.id] ?? 0) + 1;
      if (weight > 1) led.counters = (led.counters ?? 0) + 1;
    }
    const move = detectNamedMove(state, kick.by, receiver, link);
    if (move) recordNamedMove(state, receiver.side, move);
    return { kind: 'stitch', stitches: n, link, move, counter: weight > 1 };
  }
  if (thread.side !== -1 && thread.side !== receiver.side) {
    const snapped = cutThread(thread, kick && kick.kind === 'pass' ? 'intercepted' : 'won back', receiver, clock);
    state.activeMove = null;
    return { kind: 'snap', stitches: 0, snapped };
  }
  if (thread.side === -1) {
    thread.side = receiver.side;
    thread.nodes = [{ x: receiver.x, y: receiver.y, num: 0, by: receiver.num }];
    thread.stitches = 0;
    thread.heldSince = clock;
  }
  return { kind: 'keep', stitches: thread.stitches };
}

/** A tackle that wins the ball snaps the carrier's side's thread outright. */
export function snapOnTackle(state, winner) {
  if (state.thread.side === -1 || state.thread.side === winner.side) return null;
  state.activeMove = null;
  return cutThread(state.thread, "tackled", winner, state.t);
}

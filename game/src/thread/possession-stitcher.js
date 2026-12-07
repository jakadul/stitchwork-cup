// Decides what each change of possession does to the thread: a teammate receiving a pass stitches it,
// an opponent intercepting or tackling snaps it, a loose ball the same side picks up keeps it as it is.
import { addStitch, cutThread } from './pass-thread-loom.js';

/**
 * Called whenever a player gains the ball. `kick` is the last kick (who struck it and how).
 * Returns an event for the ticker and the crowd: { kind: 'stitch'|'snap'|'keep', stitches, snapped }.
 */
export function stitchOnReceive(state, receiver, kick) {
  const thread = state.thread;
  const clock = state.t;
  if (kick && kick.kind === 'pass' && kick.by && kick.by.side === receiver.side && kick.by !== receiver) {
    const n = addStitch(thread, kick.by, receiver, clock);
    return { kind: 'stitch', stitches: n };
  }
  if (thread.side !== -1 && thread.side !== receiver.side) {
    const snapped = cutThread(thread, kick && kick.kind === 'pass' ? 'intercepted' : 'won back', receiver, clock);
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
  return cutThread(state.thread, "tackled", winner, state.t);
}

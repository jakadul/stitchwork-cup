// THE RULE: every completed pass stitches a thread across the pitch, and the thread loads the shot.
// The loom keeps one live thread, owned by the side that is passing. A pass that reaches a teammate
// adds a stitch (a knot drawn where the ball was received). An opponent who wins the ball snaps it,
// the ball going out frays it, and a goal ties it off.

export const MAX_STITCHES = 6;

export function createThread() {
  return { side: -1, nodes: [], stitches: 0, bornAt: 0, lastStitchAt: 0, heldSince: 0 };
}

/** Starts a fresh thread for a side from the spot where its passer struck the ball. */
export function startThread(thread, side, from, clock) {
  thread.side = side;
  thread.nodes = [{ x: from.x, y: from.y, num: 0, by: from.num ?? 0 }];
  thread.stitches = 0;
  thread.bornAt = clock;
  thread.lastStitchAt = clock;
  thread.heldSince = clock;
}

/**
 * A completed pass: the receiver ties the next knot with its classified link type. `weight` is 2 for a
 * counter-stitch (a link that finds the gap in the defending plan, see counter-stitch.js), else 1.
 */
export function addStitch(thread, passer, receiver, clock, link = null, weight = 1) {
  if (thread.side !== receiver.side || thread.nodes.length === 0) startThread(thread, receiver.side, passer, clock);
  thread.stitches = Math.min(MAX_STITCHES, thread.stitches + weight);
  thread.nodes.push({ x: receiver.x, y: receiver.y, num: thread.stitches, by: receiver.num, counter: weight > 1, link: link ?? { id: 'PASS', label: 'PASS', bg: '#2f9e44', fg: '#ffffff' } });
  if (thread.nodes.length > MAX_STITCHES + 1) thread.nodes.shift();
  thread.lastStitchAt = clock;
  thread.heldSince = clock;
  return thread.stitches;
}

/** Ends the live thread and hands back what it was, so the snap can be drawn and counted. */
export function cutThread(thread, reason, where, clock) {
  const was = { side: thread.side, stitches: thread.stitches, nodes: thread.nodes.slice(), reason, x: where.x, y: where.y, t: clock };
  thread.side = -1;
  thread.nodes = [];
  thread.stitches = 0;
  thread.heldSince = clock;
  return was;
}

/** Stitches a side may spend on its next shot (0 when the thread is the other side's). */
export function stitchesFor(thread, side) {
  return thread.side === side ? thread.stitches : 0;
}

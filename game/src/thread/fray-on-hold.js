// A ball held too long frays the thread: every 4 seconds a carrier dribbles without passing, the
// thread loses a stitch. Chasing the ball alone empties the shot; passing keeps it loaded.

export const FRAY_EVERY = 4;

/** Called each tick while a player of the thread's side carries the ball. Returns true when a stitch frayed. */
export function frayWhileHeld(thread, carrier, simTime) {
  if (thread.side !== carrier.side || thread.stitches === 0) {
    thread.heldSince = simTime;
    return false;
  }
  const every = carrier.trait === 'LOOM' ? FRAY_EVERY * 1.5 : FRAY_EVERY;
  if (simTime - thread.heldSince < every) return false;
  thread.heldSince = simTime;
  thread.stitches -= 1;
  if (thread.nodes.length > 1) thread.nodes.shift();
  return true;
}

/** 0..1: how close the held ball is to fraying the next stitch (drawn as the thread's flicker). */
export function frayProgress(thread, simTime) {
  if (thread.stitches === 0) return 0;
  return Math.min(1, (simTime - thread.heldSince) / FRAY_EVERY);
}

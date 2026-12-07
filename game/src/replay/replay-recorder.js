// The replay tape: a ring of the last six seconds of play, one frame per tick, holding just what the
// renderer needs (where everyone was, the ball and the thread).
export const TAPE_SECONDS = 6;
const FRAMES = TAPE_SECONDS * 60;

export function createTape() {
  return { frames: [], head: 0 };
}

/** Records the current tick. */
export function recordFrame(state) {
  const tape = state.tape ?? (state.tape = createTape());
  const frame = {
    t: state.t,
    players: state.players.map((p) => [p.x, p.y, p.vx, p.vy, p.facing, p.stride ?? 0, p.stun]),
    ball: [state.ball.x, state.ball.y, state.ball.z],
    thread: { side: state.thread.side, stitches: state.thread.stitches, nodes: state.thread.nodes.map((n) => ({ ...n })) },
  };
  if (tape.frames.length < FRAMES) tape.frames.push(frame);
  else {
    tape.frames[tape.head] = frame;
    tape.head = (tape.head + 1) % FRAMES;
  }
}

/** The tape in time order, oldest first. */
export function tapeInOrder(tape) {
  return tape.frames.slice(tape.head).concat(tape.frames.slice(0, tape.head));
}

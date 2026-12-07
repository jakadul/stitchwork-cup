// The goal replay: after the celebration, the last few seconds before the goal run again at 55% speed
// from a tighter camera, with the thread that loaded the shot drawn knot by knot. Enter skips it.
import { tapeInOrder } from './replay-recorder.js';

export const REPLAY_SECONDS = 3.6;
export const REPLAY_SPEED = 0.55;

/** Starts a replay of the end of the tape. */
export function startReplay(state) {
  if (!state.tape || state.tape.frames.length < 30) return false;
  const frames = tapeInOrder(state.tape);
  const n = Math.min(frames.length, Math.round(REPLAY_SECONDS * 60));
  state.replay = { frames: frames.slice(frames.length - n), pos: 0, done: false };
  return true;
}

/** Advances the replay; returns true when it has finished. */
export function stepReplay(state, dt) {
  const r = state.replay;
  if (!r) return true;
  r.pos += dt * 60 * REPLAY_SPEED;
  if (r.pos >= r.frames.length - 1) r.done = true;
  return r.done;
}

export function skipReplay(state) {
  if (state.replay) state.replay.done = true;
}

/** Runs `draw` with the players, ball and thread put back where they were in the replay frame. */
export function withReplayFrame(state, draw) {
  const r = state.replay;
  if (!r || r.done) return draw();
  const f = r.frames[Math.min(r.frames.length - 1, Math.floor(r.pos))];
  const saved = state.players.map((p) => [p.x, p.y, p.vx, p.vy, p.facing, p.stride, p.stun, p.celebrate]);
  const ball = state.ball;
  const savedBall = [ball.x, ball.y, ball.z, ball.owner];
  const savedThread = state.thread;
  state.players.forEach((p, i) => {
    const q = f.players[i];
    if (!q) return;
    [p.x, p.y, p.vx, p.vy, p.facing, p.stride, p.stun] = q;
    p.celebrate = null;
  });
  [ball.x, ball.y, ball.z] = f.ball;
  ball.owner = null;
  state.thread = { ...f.thread, heldSince: state.t };
  try {
    draw();
  } finally {
    state.players.forEach((p, i) => {
      [p.x, p.y, p.vx, p.vy, p.facing, p.stride, p.stun, p.celebrate] = saved[i];
    });
    [ball.x, ball.y, ball.z, ball.owner] = savedBall;
    state.thread = savedThread;
  }
}

/** The ball position in the current replay frame (the camera follows it). */
export function replayBall(state) {
  const r = state.replay;
  if (!r || r.done) return null;
  const f = r.frames[Math.min(r.frames.length - 1, Math.floor(r.pos))];
  return { x: f.ball[0], y: f.ball[1], z: f.ball[2], vx: 0, vy: 0 };
}

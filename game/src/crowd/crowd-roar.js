// The crowd reads the thread. Every stitch of a home move lifts the roar, a snapped thread draws a groan,
// a shot raises them out of their seats, and the ball crossing the line sets the scoring end jumping.
import { attackGoalX, PITCH } from '../pitch/pitch-geometry.js';

/** Eases the roar toward what the play deserves; called every tick. */
export function updateCrowd(state, dt) {
  const c = state.crowd;
  const ball = state.ball;
  const s = state.thread.stitches;
  const homeThread = state.thread.side === 0 ? s : 0;
  const awayThread = state.thread.side === 1 ? s : 0;
  const nearGoal = Math.max(0, 1 - Math.min(Math.abs(ball.x), Math.abs(PITCH.length - ball.x)) / 30);
  const shotInFlight = !ball.owner && ball.lastKick?.kind === 'shot' && state.t - ball.lastKick.t < 1.5;
  const target = Math.min(1, 0.22 + homeThread * 0.09 + awayThread * 0.04 + nearGoal * 0.25 + (shotInFlight ? 0.35 : 0));
  c.roar += (target - c.roar) * Math.min(1, dt * 1.8);
  c.joy[0] = Math.max(0, c.joy[0] - dt * 0.22);
  c.joy[1] = Math.max(0, c.joy[1] - dt * 0.22);
  c.groan = Math.max(0, c.groan - dt * 0.6);
  // A long home thread starts a wave around the main stand.
  c.wave = homeThread >= 4 ? (c.wave + dt * 0.55) % 1 : Math.max(0, c.wave - dt);
}

export function crowdGoal(state, side) {
  state.crowd.joy[side] = 1;
  state.crowd.roar = 1;
}

export function crowdGroan(state, stitches) {
  state.crowd.groan = Math.min(1, 0.3 + stitches * 0.15);
}

/** Which end of the main stand belongs to which side (home fans fill most of it). */
export function sectionSide(u, state) {
  const awayEnd = attackGoalX(0, 1) === PITCH.length ? 0.82 : 0.0;
  return u >= awayEnd && u <= awayEnd + 0.18 ? 1 : 0;
}

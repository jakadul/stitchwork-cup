// Did the ball cross a goal line between the posts and under the bar this tick? The post and bar
// throw it back out instead.
import { PITCH, GOAL_LOW_Y, GOAL_HIGH_Y, inGoalMouth } from './pitch-geometry.js';

/** Returns the x of the goal line the ball went in at (0 or 105), or null. */
export function goalScored(ball, prevX) {
  for (const gx of [0, PITCH.length]) {
    const crossed = gx === 0 ? prevX >= 0 && ball.x < 0 : prevX <= PITCH.length && ball.x > PITCH.length;
    if (crossed && inGoalMouth(ball.y, ball.z)) return gx;
  }
  return null;
}

/** Bounces the ball off a post or the bar when it meets one. Returns 'post', 'bar' or null. */
export function frameRebound(ball) {
  for (const gx of [0, PITCH.length]) {
    if (Math.abs(ball.x - gx) > 0.35) continue;
    for (const py of [GOAL_LOW_Y, GOAL_HIGH_Y]) {
      if (Math.abs(ball.y - py) < 0.25 && ball.z < PITCH.goalHeight) {
        ball.vx = -ball.vx * 0.6;
        ball.vy += (ball.y - py) * 4;
        return 'post';
      }
    }
    if (ball.y > GOAL_LOW_Y && ball.y < GOAL_HIGH_Y && Math.abs(ball.z - PITCH.goalHeight) < 0.22) {
      ball.vx = -ball.vx * 0.55;
      ball.vz = -Math.abs(ball.vz) * 0.5;
      return 'bar';
    }
  }
  return null;
}

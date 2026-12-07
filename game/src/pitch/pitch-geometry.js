// The pitch in metres. x runs goal to goal (0 = home goal line, 105 = away goal line), y runs
// touchline to touchline (0 = near side, under the camera; 68 = far side, under the main stand).
// Home attacks toward x = 105 in the first half; ends swap at half time.

export const PITCH = {
  length: 105,
  width: 68,
  centreSpot: { x: 52.5, y: 34 },
  centreCircle: 9.15,
  goalWidth: 7.32,
  goalHeight: 2.44,
  goalDepth: 2.2,
  boxDepth: 16.5,
  boxWidth: 40.32,
  sixDepth: 5.5,
  sixWidth: 18.32,
  penaltySpot: 11,
  arcRadius: 9.15,
};

export const GOAL_LOW_Y = PITCH.centreSpot.y - PITCH.goalWidth / 2;
export const GOAL_HIGH_Y = PITCH.centreSpot.y + PITCH.goalWidth / 2;

/** The x of the goal line a side attacks: side 0 attacks +x in the first half. */
export function attackGoalX(side, half) {
  const towardRight = (side === 0) === (half === 1);
  return towardRight ? PITCH.length : 0;
}

/** Direction (+1 or -1) a side attacks along x. */
export function attackDir(side, half) {
  return attackGoalX(side, half) === PITCH.length ? 1 : -1;
}

/** True when (y, z) passes between the posts and under the bar. */
export function inGoalMouth(y, z) {
  return y > GOAL_LOW_Y && y < GOAL_HIGH_Y && z < PITCH.goalHeight;
}

/** Where the ball went out, or null while it is in play. */
export function outOfPlay(ball) {
  if (ball.y < -0.2) return { kind: 'touch', side: 'near' };
  if (ball.y > PITCH.width + 0.2) return { kind: 'touch', side: 'far' };
  if (ball.x < -0.2) return { kind: 'byline', end: 0 };
  if (ball.x > PITCH.length + 0.2) return { kind: 'byline', end: PITCH.length };
  return null;
}

/** Distance from a point to the centre of the goal a side attacks. */
export function distanceToGoal(p, side, half) {
  const gx = attackGoalX(side, half);
  return Math.hypot(gx - p.x, PITCH.centreSpot.y - p.y);
}

/** Opening angle (radians) of the goal mouth seen from a point: the bigger, the better the shot. */
export function goalMouthAngle(p, side, half) {
  const gx = attackGoalX(side, half);
  const a1 = Math.atan2(GOAL_LOW_Y - p.y, gx - p.x);
  const a2 = Math.atan2(GOAL_HIGH_Y - p.y, gx - p.x);
  let d = Math.abs(a1 - a2);
  if (d > Math.PI) d = 2 * Math.PI - d;
  return d;
}

export function clampToPitch(p, margin = 0.5) {
  p.x = Math.max(margin, Math.min(PITCH.length - margin, p.x));
  p.y = Math.max(margin, Math.min(PITCH.width - margin, p.y));
  return p;
}

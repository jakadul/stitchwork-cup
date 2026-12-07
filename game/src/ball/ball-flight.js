// The ball in three dimensions: it flies under gravity with a little air drag, bounces off the turf
// losing pace each time, and rolls with grass friction once it is down. Wet grass rolls faster and
// skids further; a dry, long-grass pitch slows a pass sooner.

export const GRAVITY = 9.81;
const BOUNCE = 0.52;
const AIR_DRAG = 0.06;

export function createBall() {
  return { x: 52.5, y: 34, z: 0, vx: 0, vy: 0, vz: 0, spin: 0, owner: null, lastKick: null, trail: [] };
}

/** Rolling deceleration in m/s^2 for the day's turf. */
export function rollFriction(weather) {
  return weather && weather.wet ? 2.4 : 3.3;
}

/** Advances a free ball by dt seconds. Returns 'bounce' when it hits the turf hard enough to hear. */
export function stepBall(ball, dt, weather) {
  let sound = null;
  if (ball.z > 0 || ball.vz > 0) {
    ball.vz -= GRAVITY * dt;
    const drag = 1 - AIR_DRAG * dt;
    ball.vx *= drag;
    ball.vy *= drag;
    // Curl: side spin bends the flight a touch.
    const sp = Math.hypot(ball.vx, ball.vy);
    if (sp > 1 && ball.spin) {
      ball.vx += (-ball.vy / sp) * ball.spin * dt;
      ball.vy += (ball.vx / sp) * ball.spin * dt;
    }
    ball.z += ball.vz * dt;
    if (ball.z <= 0) {
      ball.z = 0;
      if (ball.vz < -2) sound = 'bounce';
      ball.vz = -ball.vz * BOUNCE;
      ball.vx *= 0.86;
      ball.vy *= 0.86;
      if (ball.vz < 0.8) ball.vz = 0;
    }
  } else {
    const sp = Math.hypot(ball.vx, ball.vy);
    if (sp > 0) {
      const ns = Math.max(0, sp - rollFriction(weather) * dt);
      ball.vx *= ns / sp;
      ball.vy *= ns / sp;
    }
    ball.spin *= 0.9;
  }
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.trail.push({ x: ball.x, y: ball.y, z: ball.z });
  if (ball.trail.length > 10) ball.trail.shift();
  return sound;
}

export function ballSpeed(ball) {
  return Math.hypot(ball.vx, ball.vy, ball.vz);
}

// Weighting a pass so it travels and arrives: the kicker leads a running receiver, rolls a short ball
// along the grass at the pace that dies at his feet, and lofts anything past 26 m over the press.
import { GRAVITY, rollFriction } from './ball-flight.js';

export const LOFT_OVER = 26;

/** Where to aim so the ball meets a receiver who keeps running for the ball's travel time. */
export function leadTarget(from, receiver, speedGuess = 14) {
  const d = Math.hypot(receiver.x - from.x, receiver.y - from.y);
  const t = d / speedGuess;
  return { x: receiver.x + receiver.vx * t * 0.8, y: receiver.y + receiver.vy * t * 0.8 };
}

/** The kick velocity for a pass from `from` to point `to`. */
export function passVelocity(from, to, weather, skill = 0.7) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const d = Math.hypot(dx, dy) || 1;
  const ux = dx / d;
  const uy = dy / d;
  if (d > LOFT_OVER) {
    // A lofted ball: choose a flight time, then the launch that lands it on the spot.
    const flight = 0.9 + d / 34;
    const horiz = (d * 0.9) / flight;
    return { vx: ux * horiz, vy: uy * horiz, vz: (GRAVITY * flight) / 2, lofted: true };
  }
  // A ground pass: v^2 = 2 a d leaves it rolling at ~3 m/s when it arrives.
  const a = rollFriction(weather);
  const v = Math.min(24, Math.sqrt(2 * a * d + 9) * (1.04 + (1 - skill) * 0.08));
  return { vx: ux * v, vy: uy * v, vz: 0, lofted: false };
}

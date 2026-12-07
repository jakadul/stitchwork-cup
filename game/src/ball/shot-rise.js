// Striking a shot: the thread's load sets the pace and the rise, the shooter's skill and the load set
// how close to the aimed spot it goes. A rocket rises through the box and dips under the bar.
import { traitFactor } from '../teams/player-traits.js';
import { shotLoad } from '../thread/stitch-shot-charge.js';
import { attackGoalX, GOAL_LOW_Y, GOAL_HIGH_Y } from '../pitch/pitch-geometry.js';

/** Clamps an aim point to just inside the posts of the goal a side attacks. */
export function aimInsideGoal(aim, side, half) {
  const gx = attackGoalX(side, half);
  return { x: gx, y: Math.max(GOAL_LOW_Y + 0.5, Math.min(GOAL_HIGH_Y - 0.5, aim.y)) };
}

/** The kick velocity for a shot loaded with `stitches`, aimed at `aim` (already inside the goal). */
export function shotVelocity(shooter, aim, stitches, rng) {
  const load = shotLoad(stitches);
  const dx = aim.x - shooter.x;
  const dy = aim.y - shooter.y;
  const d = Math.hypot(dx, dy) || 1;
  const wobble = rng.gauss() * load.spread * (1.25 - shooter.skill.shot * 0.5);
  const ang = Math.atan2(dy, dx) + wobble;
  const speed = load.speed * (0.92 + shooter.skill.shot * 0.12) * (0.85 + 0.15 * shooter.breath) * traitFactor(shooter, 'ROCKET', 1.08);
  // Rise: a loaded shot climbs; from close in it is kept low so it stays under the bar.
  const lift = load.lift * Math.min(1, d / 22) + rng.range(0, 0.6);
  return { vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed, vz: lift, spin: rng.range(-1.5, 1.5) };
}

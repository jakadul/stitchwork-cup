// Striking a shot: the thread's load sets the pace and the rise, the shooter's skill and the load set
// how close to the aimed spot it goes. A rocket rises through the box and dips under the bar.
import { traitFactor } from '../teams/player-traits.js';
import { shotLoad } from '../thread/stitch-shot-charge.js';
import { attackGoalX, GOAL_LOW_Y, GOAL_HIGH_Y } from '../pitch/pitch-geometry.js';
import { GRAVITY } from './ball-flight.js';

/** Clamps an aim point to just inside the posts of the goal a side attacks. */
export function aimInsideGoal(aim, side, half) {
  const gx = attackGoalX(side, half);
  return { x: gx, y: Math.max(GOAL_LOW_Y + 0.5, Math.min(GOAL_HIGH_Y - 0.5, aim.y)) };
}

/** The kick velocity for a shot loaded with `stitches`, aimed at `aim` (already inside the goal); `boost` is a fresh named move's lift. */
export function shotVelocity(shooter, aim, stitches, rng, boost = 1) {
  const load = shotLoad(stitches);
  const dx = aim.x - shooter.x;
  const dy = aim.y - shooter.y;
  const d = Math.hypot(dx, dy) || 1;
  const wobble = rng.gauss() * load.spread * (1.25 - shooter.skill.shot * 0.5);
  const ang = Math.atan2(dy, dx) + wobble;
  const base = load.speed * (0.92 + shooter.skill.shot * 0.12) * (0.85 + 0.15 * shooter.breath) * traitFactor(shooter, 'ROCKET', 1.08);
  const speed = base * boost;
  // Rise: a loaded shot climbs; from close in it is kept low so it stays under the bar.
  let lift = load.lift * Math.min(1, d / 22) + rng.range(0, 0.6);
  // A boosted shot reaches the line sooner, so its climb is trimmed to cross at the height the plain one would.
  if (boost > 1) lift = Math.max(0.2, lift * boost - ((GRAVITY * d) / (2 * base)) * (boost - 1 / boost));
  return { vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed, vz: lift, spin: rng.range(-1.5, 1.5) };
}

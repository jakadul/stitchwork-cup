// Breath: every player carries a bank of it. Sprinting spends it fast, jogging refills it slowly, and a
// player with an empty bank runs at three quarters of his pace. The bank also refills less as the match
// gets late, so a side that pressed every ball in the first half crawls through the last ten minutes.

import { traitFactor } from '../teams/player-traits.js';
import { limpFactor } from '../rules/injury-knock.js';

export const SPRINT_COST = 0.22; // per second
export const JOG_REFILL = 0.07; // per second, at kick-off

/** Refill rate falls from 100% at kick-off to 45% at the final whistle. */
export function refillRate(matchFraction) {
  return JOG_REFILL * (1 - 0.55 * Math.max(0, Math.min(1, matchFraction)));
}

export function updateBreath(p, sprinting, dt, matchFraction, refillMul = 1) {
  const cost = SPRINT_COST * traitFactor(p, 'ENGINE', 0.7);
  if (sprinting && p.breath > 0) p.breath = Math.max(0, p.breath - cost * dt);
  else p.breath = Math.min(1, p.breath + refillRate(matchFraction) * refillMul * dt);
}

/** Top speed in m/s for a player right now. */
/** Tired legs: full pace down to 62% breath, then up to 26% slower on an empty tank. */
export function legsFactor(p) {
  return 0.74 + 0.26 * Math.min(1, p.breath * 1.6);
}

export function topSpeed(p, sprinting) {
  const base = 5.2 + 1.6 * p.skill.pace;
  const legs = legsFactor(p);
  const sprint = sprinting && p.breath > 0.02 ? 1.38 : 1;
  const withBall = p.hasBall ? 0.9 : 1;
  return base * legs * sprint * withBall * limpFactor(p);
}

// Pressing: a defender who closes a carrier can lunge for the ball. A tackle from in front with breath
// in the legs usually wins it and snaps the carrier's thread; a tired lunge or one from behind misses,
// and the tackler is left on the turf for a moment while the move goes on.
import { dist } from '../core/vec.js';
import { traitFactor } from '../teams/player-traits.js';
import { feintFactor } from '../control/feint-dodge.js';

export const TACKLE_REACH = 2.1;
export const TACKLE_COOLDOWN = 0.9;
export const MISS_STUN = 0.7;

/** 1 when the presser comes from straight in front of the carrier, 0 from right behind. */
export function approachFront(presser, carrier) {
  const d = dist(presser, carrier) || 1;
  const tx = (presser.x - carrier.x) / d;
  const ty = (presser.y - carrier.y) / d;
  return (Math.cos(carrier.facing) * tx + Math.sin(carrier.facing) * ty + 1) / 2;
}

/** Chance (0..1) that `presser` wins the ball from `carrier` right now. */
export function tackleChance(presser, carrier) {
  const d = dist(presser, carrier);
  if (d > TACKLE_REACH) return 0;
  // From in front of the carrier (against its facing) is best; from behind is a foul-free gamble.
  const front = approachFront(presser, carrier);
  const legs = 0.45 + 0.55 * presser.breath;
  const skill = presser.skill.tackle - carrier.skill.dribble * 0.5 + 0.5;
  const reach = 1 - d / (TACKLE_REACH + 0.4);
  const breaker = traitFactor(presser, 'BREAKER', 1.25) * feintFactor(carrier);
  return Math.max(0.05, Math.min(0.9, (0.3 + 0.55 * front) * legs * skill * (0.6 + 0.5 * reach) * breaker));
}

/** Resolves a lunge. Returns 'won' or 'missed' and sets cooldowns and stuns. */
export function lungeTackle(presser, carrier, rng) {
  presser.tackleCooldown = TACKLE_COOLDOWN;
  presser.breath = Math.max(0, presser.breath - 0.06);
  if (rng.next() < tackleChance(presser, carrier)) {
    carrier.stun = 0.45;
    return 'won';
  }
  presser.stun = MISS_STUN;
  return 'missed';
}

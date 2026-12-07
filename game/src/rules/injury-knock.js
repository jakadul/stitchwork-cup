// Knocks: now and then a fouled player is hurt. He stays down for a few seconds, then plays on with a
// limp (15% slower) until the manager takes him off, which the bench does first.
import { pushTicker } from '../match/match-state.js';
import { emit } from '../match/match-events.js';
import { addStoppage } from '../match/added-time.js';

export const KNOCK_CHANCE = 0.12;

/** Rolls for a knock after a foul on `victim`; returns true when he is hurt. */
export function maybeKnock(state, victim, fromBehind) {
  const chance = KNOCK_CHANCE * (fromBehind ? 1.6 : 1);
  if (victim.injured || state.rng.next() > chance) return false;
  victim.injured = true;
  victim.stun = 2.8;
  addStoppage(state, 'injury');
  emit(state, 'injury', { side: victim.side, name: victim.name });
  pushTicker(state, `${victim.name} IS HURT · PLAYS ON WITH A LIMP`, victim.side);
  return true;
}

/** Speed multiplier for a limping player. */
export function limpFactor(p) {
  return p.injured ? 0.85 : 1;
}

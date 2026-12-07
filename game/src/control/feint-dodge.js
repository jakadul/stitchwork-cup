// The feint: the carrier drops a shoulder and cuts the other way. For half a second any tackle aimed
// at him lands on the space he just left (a quarter of its usual chance). It costs a gulp of breath
// and needs two and a half seconds before it can be sold again. The computer's dribblers use it too,
// more often the better they dribble.
import { emit } from '../match/match-events.js';

export const FEINT_WINDOW = 0.5;
export const FEINT_COOLDOWN = 2.5;
export const FEINT_TACKLE_FACTOR = 0.25;

/** Sells a feint if the carrier can; returns true when he did. */
export function feint(state, carrier) {
  if ((carrier.feintCooldown ?? 0) > 0 || carrier.breath < 0.08) return false;
  carrier.feintTime = FEINT_WINDOW;
  carrier.feintCooldown = FEINT_COOLDOWN;
  carrier.breath -= 0.05;
  const cut = state.rng.next() < 0.5 ? 0.7 : -0.7;
  carrier.facing += cut;
  carrier.vx += Math.cos(carrier.facing) * 2.2;
  carrier.vy += Math.sin(carrier.facing) * 2.2;
  emit(state, 'feint', { side: carrier.side, name: carrier.name });
  state.sounds.push({ name: 'feint', strength: 1 });
  return true;
}

/** Counts down the window and the cooldown (every player, every tick). */
export function tickFeint(p, dt) {
  if (p.feintTime > 0) p.feintTime = Math.max(0, p.feintTime - dt);
  if (p.feintCooldown > 0) p.feintCooldown = Math.max(0, p.feintCooldown - dt);
}

/** Multiplier on a tackle against this carrier: small while the feint is sold. */
export function feintFactor(carrier) {
  return carrier && carrier.feintTime > 0 ? FEINT_TACKLE_FACTOR : 1;
}

/** A computer carrier with a presser closing in front of him may feint. */
export function aiMaybeFeint(state, carrier, dt) {
  if (carrier.side === state.humanSide && state.selected === carrier) return false;
  let close = null;
  for (const o of state.teams[1 - carrier.side].players) {
    const d = Math.hypot(o.x - carrier.x, o.y - carrier.y);
    if (d < 2.8 && (!close || d < close.d)) close = { o, d };
  }
  if (!close) return false;
  const rate = 0.6 * carrier.skill.dribble;
  return state.rng.next() < rate * dt && feint(state, carrier);
}

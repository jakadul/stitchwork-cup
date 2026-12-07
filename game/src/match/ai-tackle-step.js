// Computer pressers lunge: when the chosen presser is in reach of the carrier he goes to ground a few
// times a second, with the referee watching. Nobody challenges a keeper holding the ball.
import { TACKLE_REACH } from '../press/press-tackle.js';
import { refereedLunge } from '../rules/foul-whistle.js';
import { winByTackle } from '../control/human-control.js';

export function aiTackles(state, presser, dt) {
  const owner = state.ball.owner;
  if (!presser || !owner || presser.tackleCooldown > 0 || presser.stun > 0) return;
  if (owner.isKeeper) return; // nobody tackles a keeper holding the ball
  if (Math.hypot(owner.x - presser.x, owner.y - presser.y) > TACKLE_REACH) return;
  if (state.rng.next() > dt * 4.5) return;
  const result = refereedLunge(state, presser, owner);
  if (result === 'won') winByTackle(state, presser, owner);
  else if (result === 'missed') state.ledger[presser.side].tacklesMissed += 1;
}

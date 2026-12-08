// Computer pressers lunge or slide: standing tackles in tight quarters, and committed slide
// tackles when a loaded thread threatens and the approach angle is clean.
import { TACKLE_REACH } from '../press/press-tackle.js';
import { shouldAiSlide, refereedSlide } from '../press/slide-tackle.js';
import { doctrineFor } from '../tactics/thread-doctrine.js';
import { refereedLunge } from '../rules/foul-whistle.js';
import { winByTackle } from '../control/human-control.js';

export function aiTackles(state, presser, dt) {
  const owner = state.ball.owner;
  if (!presser || !owner || presser.tackleCooldown > 0 || presser.stun > 0) return;
  if (owner.isKeeper) return; // nobody tackles a keeper holding the ball
  const d = Math.hypot(owner.x - presser.x, owner.y - presser.y);
  const slideBias = doctrineFor(state, presser.side).slideBias;
  if (shouldAiSlide(state, presser, owner, dt, slideBias)) {
    const result = refereedSlide(state, presser, owner);
    if (result === 'won') winByTackle(state, presser, owner);
    return;
  }
  if (d > TACKLE_REACH) return;
  if (state.rng.next() > dt * 4.5) return;
  const result = refereedLunge(state, presser, owner);
  if (result === 'won') winByTackle(state, presser, owner);
  else if (result === 'missed') state.ledger[presser.side].tacklesMissed += 1;
}

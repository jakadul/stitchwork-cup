// The ball at a player's feet: it moves with him (pinned to the spot at a restart), his side is
// credited with possession, and a ball held too long frays the thread.
import { dribbleBall } from '../ball/ball-control.js';
import { frayWhileHeld } from '../thread/fray-on-hold.js';
import { pushTicker } from './match-state.js';

/** One tick for a carried ball. */
export function stepCarriedBall(state) {
  const ball = state.ball;
  if (state.restart && state.phase !== 'kickoff') {
    ball.owner.x = state.restart.spot.x;
    ball.owner.y = state.restart.spot.y;
  }
  dribbleBall(ball, ball.owner);
  ball.owner.hasBall = true;
  state.ledger[ball.owner.side].possessionTicks += 1;
  if (frayWhileHeld(state.thread, ball.owner, state.t)) {
    state.ledger[ball.owner.side].frayed += 1;
    pushTicker(state, `HELD TOO LONG · THE THREAD FRAYS TO ${state.thread.stitches}`, ball.owner.side);
  }
}

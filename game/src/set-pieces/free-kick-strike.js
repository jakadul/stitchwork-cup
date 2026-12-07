// The direct free kick: from shooting range the taker bends it over the wall toward the far corner. It
// carries the thread the foul left intact, so a free kick won by a loaded move is a real chance.
import { attackGoalX, PITCH } from '../pitch/pitch-geometry.js';
import { kickShot } from '../match/kick-ball.js';
import { inShootingRange } from './free-kick-wall.js';
import { pushTicker } from '../match/match-state.js';

/** True when the AI taker should go for goal rather than pass. */
export function wantsDirectFreeKick(state, taker) {
  return state.restart && state.restart.kind === 'FREE KICK' && inShootingRange(state.restart.spot, taker.side, state.half);
}

/** Strikes the free kick: aimed inside the far post, lifted over the wall, curling back down. */
export function strikeFreeKick(state, taker) {
  const gx = attackGoalX(taker.side, state.half);
  const far = taker.y < PITCH.centreSpot.y ? 1 : -1;
  kickShot(state, taker, { x: gx, y: PITCH.centreSpot.y + far * 2.7 });
  const ball = state.ball;
  const d = Math.hypot(gx - ball.x, PITCH.centreSpot.y - ball.y);
  const speed = Math.hypot(ball.vx, ball.vy);
  const t = d / Math.max(10, speed);
  // Enough lift to clear a 2 m wall 9 m out, then dip under the bar.
  ball.vz = Math.max(ball.vz, Math.min(9, 2.6 / Math.max(0.25, 9.15 / speed) + 4.9 * (9.15 / speed)));
  ball.spin = -far * Math.sign(ball.vx || 1) * 1.3;
  ball.lastKick.freeKick = true;
  pushTicker(state, `${taker.name} BENDS IT OVER THE WALL`, taker.side);
  return t;
}

// Keepers: stand on the line between the ball and the middle of the goal, come off it as the ball comes
// closer, dive across for a shot, and roll the ball out to a full-back once it is safe in the gloves.
import { attackGoalX, PITCH, GOAL_LOW_Y, GOAL_HIGH_Y } from '../pitch/pitch-geometry.js';
import { keeperHoldChance } from '../thread/stitch-shot-charge.js';
import { penaltySaveChance } from '../set-pieces/penalty-kick.js';

/** The spot a keeper wants this tick, and whether he is diving. */
export function keeperSpot(keeper, state) {
  const ball = state.ball;
  const gx = attackGoalX(1 - keeper.side, state.half);
  const dir = gx === 0 ? 1 : -1;
  const kick = ball.lastKick;
  if (state.restart && state.restart.kind === 'PENALTY' && state.restart.side !== keeper.side) {
    keeper.penaltyGuess = keeper.penaltyGuess ?? (state.rng.next() < 0.5 ? -1 : 1);
    return { x: gx + dir * 0.4, y: PITCH.centreSpot.y, dive: false };
  }
  if (!ball.owner && kick && kick.kind === 'shot' && kick.by.side !== keeper.side && ball.vx * dir < 0) {
    // Predict where the shot crosses the keeper's line and dive for it.
    const lineX = gx + dir * 0.9;
    const t = (lineX - ball.x) / (ball.vx || -1e-3);
    const y = ball.y + ball.vy * Math.max(0, t);
    return { x: lineX, y: Math.max(GOAL_LOW_Y - 0.6, Math.min(GOAL_HIGH_Y + 0.6, y)), dive: true };
  }
  const dBall = Math.hypot(ball.x - gx, ball.y - PITCH.centreSpot.y);
  const off = Math.max(0.8, Math.min(7, (40 - dBall) * 0.2));
  const ang = Math.atan2(ball.y - PITCH.centreSpot.y, (ball.x - gx) * dir);
  return {
    x: gx + dir * off * Math.cos(ang) + dir * 0.6,
    y: PITCH.centreSpot.y + Math.sin(ang) * Math.min(off, 3.2),
    dive: false,
  };
}

/** A keeper meets a shot: 'held', 'parried' (pushed wide) or 'beaten' (it goes past him). */
export function keeperMeetsShot(keeper, state) {
  const ball = state.ball;
  const kick = ball.lastKick;
  const d = Math.hypot(kick.by.x - keeper.x, kick.by.y - keeper.y);
  const hold = kick.penalty ? penaltySaveChance(state, keeper, kick) : keeperHoldChance(kick.stitches ?? 0, d) * (0.75 + keeper.skill.reflex * 0.3) + (keeper.trait === 'SWEEPER' ? 0.06 : 0);
  keeper.penaltyGuess = null;
  const roll = state.rng.next();
  if (roll < hold) return 'held';
  if (roll < hold + (1 - hold) * 0.45) {
    const dir = attackGoalX(1 - keeper.side, state.half) === 0 ? 1 : -1;
    // Half the parries are tipped round the post and behind for a corner; the rest are pushed back out.
    const tipped = state.rng.next() < 0.5;
    ball.vx = (tipped ? -dir * state.rng.range(3, 5) : dir * state.rng.range(4, 8));
    ball.vy = (ball.y < PITCH.centreSpot.y ? -1 : 1) * state.rng.range(6, 10);
    ball.vz = state.rng.range(1.5, 4);
    keeper.stun = 0.8;
    return 'parried';
  }
  keeper.stun = 1.0;
  keeper.kickCooldown = 0.6;
  return 'beaten';
}

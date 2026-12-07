// The chip: when the keeper has come off his line, a shot can be lifted over him instead of driven at
// him. The ball is struck softer and higher so it clears his reach (2.6 m) where he stands and drops
// under the bar (2.44 m) at the line. It keeps the stitches' credit but not their pace: a chip is aim,
// not power.
import { GRAVITY } from './ball-flight.js';
import { attackGoalX, PITCH } from '../pitch/pitch-geometry.js';
import { emit } from '../match/match-events.js';
import { pushTicker } from '../match/match-state.js';

const OVER_KEEPER = 3.1;
const UNDER_BAR = 1.7;

/** How far the defending keeper stands off his goal line. */
export function keeperOffLine(state, attackingSide) {
  const keeper = state.teams[1 - attackingSide].players[0];
  return Math.abs(keeper.x - attackGoalX(attackingSide, state.half));
}

/** The flight that clears the keeper and drops under the bar, or null if none does. */
export function chipFlight(kicker, keeper, goal) {
  const dGoal = Math.hypot(goal.x - kicker.x, goal.y - kicker.y);
  const dKeeper = Math.hypot(keeper.x - kicker.x, keeper.y - kicker.y);
  if (dKeeper > dGoal - 2) return null;
  for (const h of [17, 15, 13, 11]) {
    const T = dGoal / h;
    const vz = (UNDER_BAR + (GRAVITY * T * T) / 2) / T;
    const tk = dKeeper / h;
    if (vz * tk - (GRAVITY * tk * tk) / 2 >= OVER_KEEPER) return { h, vz, dGoal };
  }
  return null;
}

/** A computer striker sometimes chips when the keeper is 5 m or more off his line and between him and goal. */
export function wantsChip(state, kicker) {
  const off = keeperOffLine(state, kicker.side);
  if (off < 5 || state.rng.next() > 0.45) return false;
  const gx = attackGoalX(kicker.side, state.half);
  const d = Math.hypot(gx - kicker.x, PITCH.centreSpot.y - kicker.y);
  return d > 12 && d < 30;
}

/** Re-strikes the ball just shot by `kicker` as a chip toward `aim`; returns true if a chip was possible. */
export function chipOver(state, kicker, aim) {
  const keeper = state.teams[1 - kicker.side].players[0];
  const goal = { x: attackGoalX(kicker.side, state.half), y: Math.max(PITCH.centreSpot.y - 3, Math.min(PITCH.centreSpot.y + 3, aim.y)) };
  const flight = chipFlight(kicker, keeper, goal);
  if (!flight) return false;
  const ball = state.ball;
  ball.vx = ((goal.x - kicker.x) / flight.dGoal) * flight.h;
  ball.vy = ((goal.y - kicker.y) / flight.dGoal) * flight.h;
  ball.vz = flight.vz;
  ball.spin = 0;
  if (ball.lastKick) ball.lastKick.chip = true;
  emit(state, 'chip', { side: kicker.side, name: kicker.name });
  state.sounds.push({ name: 'chip', strength: 1 });
  pushTicker(state, `${kicker.name} CHIPS THE KEEPER`, kicker.side);
  return true;
}

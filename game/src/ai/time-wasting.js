// Time-wasting: a side leading from the 84th minute slows the game down. Its keeper hugs the ball three
// times as long before he lets it go. Every second wasted goes back on the fourth official's board,
// and a keeper caught at it twice is booked. The cost the thread charges is the same as anywhere: a
// ball held is a ball not passed, so the leading side wins time and loses its loaded shot.
import { matchMinute, pushTicker } from '../match/match-state.js';
import { addStoppageSeconds } from '../match/added-time.js';
import { caution } from '../rules/card-book.js';

export const WASTE_FROM = 84;
export const WASTE_HOLD_FACTOR = 3.2;

/** True while `side` is ahead late on and slowing the game. */
export function isWasting(state, side) {
  if (state.half !== 2 || matchMinute(state) < WASTE_FROM) return false;
  return state.teams[side].score > state.teams[1 - side].score;
}

/** How long a keeper holds the ball before he releases it. */
export function keeperHoldFor(state, keeper, baseHold) {
  return isWasting(state, keeper.side) ? baseHold * WASTE_HOLD_FACTOR : baseHold;
}

/** Called as a keeper releases the ball: charges the wasted seconds to the board and warns or books him. */
export function chargeWaste(state, keeper, held, baseHold) {
  if (!isWasting(state, keeper.side)) return;
  const wasted = Math.max(0, held - baseHold) * state.clockRate;
  if (wasted < 4) return;
  addStoppageSeconds(state, wasted);
  state.wasted = state.wasted ?? [0, 0];
  state.wasted[keeper.side] += wasted;
  keeper.wasteWarnings = (keeper.wasteWarnings ?? 0) + 1;
  if (keeper.wasteWarnings === 1) pushTicker(state, `REFEREE WARNS ${keeper.name} FOR TIME-WASTING`, keeper.side);
  else if (keeper.wasteWarnings === 2) pushTicker(state, `${caution(state, keeper, 'TIME-WASTING')} · ${keeper.name} · TIME-WASTING`, keeper.side);
}

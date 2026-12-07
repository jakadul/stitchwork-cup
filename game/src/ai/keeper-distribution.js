// The keeper with the ball: he holds it a moment while his side spreads out, then rolls it to a free
// defender (which starts a thread from the back) or, if everyone is marked, kicks it long.
import { kickPass, kickClear } from '../match/kick-ball.js';
import { pickPass } from './pass-picker.js';
import { attackDir } from '../pitch/pitch-geometry.js';
import { roomAround, laneShadow } from '../press/pass-lane-shadow.js';
import { keeperHoldFor, chargeWaste } from './time-wasting.js';

export const KEEPER_HOLD = 1.4;

/** Decides for a keeper holding the ball; returns true when he released it. */
export function keeperDistributes(state, keeper) {
  const held = state.t - (keeper.gotBallAt ?? state.t);
  keeper.inHands = true;
  // He turns to face the pitch while his side spreads out.
  keeper.facing = attackDir(keeper.side, state.half) > 0 ? 0 : Math.PI;
  const hold = keeperHoldFor(state, keeper, KEEPER_HOLD);
  if (held < hold) return false;
  const crowded = state.teams[1 - keeper.side].players.some((o) => Math.hypot(o.x - keeper.x, o.y - keeper.y) < 6);
  if (crowded && held < KEEPER_HOLD * 3) return false;
  chargeWaste(state, keeper, held, KEEPER_HOLD);
  keeper.inHands = false;
  state.ball.z = 0; // he drops it to roll it out or kick it
  const opponents = state.teams[1 - keeper.side].players;
  let best = null;
  let bestRoom = 8;
  for (const m of state.teams[keeper.side].players) {
    if (m === keeper || m.sentOff || m.stun > 0) continue;
    const d = Math.hypot(m.x - keeper.x, m.y - keeper.y);
    if (d > 24 || d < 8) continue;
    if (laneShadow(keeper, m, opponents) > 0.05) continue;
    const room = roomAround(m, opponents);
    if (room > bestRoom) {
      bestRoom = room;
      best = m;
    }
  }
  if (!best && !crowded) {
    const option = pickPass(state, keeper);
    if (option && option.score > -0.5) best = option.mate;
  }
  if (best) kickPass(state, keeper, best);
  else kickClear(state, keeper, attackDir(keeper.side, state.half));
  return true;
}

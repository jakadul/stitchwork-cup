// Shot blocks: an outfield defender standing in a shot's path throws himself at it. A low, loaded shot
// is harder to block; a blocked shot loops off at an angle, often behind for a corner.
import { pushTicker, playSound } from '../match/match-state.js';

const BLOCK_REACH = 1.45;

/** Returns true when a defender blocked the shot this tick. */
export function tryBlock(state) {
  const ball = state.ball;
  const kick = ball.lastKick;
  if (ball.owner || !kick || kick.kind !== 'shot' || kick.blocked || ball.z > 1.9) return false;
  if (state.t - kick.t < 0.12) return false;
  for (const p of state.teams[1 - kick.by.side].players) {
    if (p.isKeeper || p.sentOff || p.stun > 0) continue;
    if (Math.hypot(p.x - ball.x, p.y - ball.y) > BLOCK_REACH) continue;
    const odds = 0.5 - (kick.stitches ?? 0) * 0.05;
    kick.blocked = true;
    if (state.rng.next() > odds) return false;
    const speed = Math.hypot(ball.vx, ball.vy);
    const side = state.rng.next() < 0.5 ? -1 : 1;
    ball.vx = ball.vx * 0.35;
    ball.vy = side * speed * 0.45;
    ball.vz = state.rng.range(2, 6);
    ball.lastKick = { by: p, kind: 'block', t: state.t };
    p.stun = 0.5;
    state.ledger[p.side].blocks = (state.ledger[p.side].blocks ?? 0) + 1;
    playSound(state, 'tackle', 0.7);
    pushTicker(state, `BLOCKED BY ${p.name}`, p.side);
    return true;
  }
  return false;
}

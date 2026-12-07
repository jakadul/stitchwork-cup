// Who has the ball: a carrier keeps it a stride ahead of his feet; a free ball goes to the first player
// who reaches it low enough to control (a keeper can claim it higher, with his hands, in his box).
import { PITCH, attackGoalX } from '../pitch/pitch-geometry.js';

const CONTROL_REACH = 1.05;
const KEEPER_REACH = 1.9;

/** Pins the ball in front of its carrier. */
export function dribbleBall(ball, carrier) {
  if (carrier.isKeeper && carrier.inHands) {
    // In the keeper's hands: held at his chest, a hand's width in front of him.
    ball.x = carrier.x + Math.cos(carrier.facing) * 0.3;
    ball.y = carrier.y + Math.sin(carrier.facing) * 0.3;
    ball.z = 1.05;
    ball.vx = carrier.vx;
    ball.vy = carrier.vy;
    ball.vz = 0;
    return;
  }
  const lead = 0.55 + Math.min(0.5, Math.hypot(carrier.vx, carrier.vy) * 0.06);
  ball.x = carrier.x + Math.cos(carrier.facing) * lead;
  ball.y = carrier.y + Math.sin(carrier.facing) * lead;
  ball.z = 0;
  ball.vx = carrier.vx;
  ball.vy = carrier.vy;
  ball.vz = 0;
}

function inOwnBox(p, half) {
  const ownGoal = attackGoalX(1 - p.side, half);
  return Math.abs(p.x - ownGoal) < PITCH.boxDepth && Math.abs(p.y - PITCH.centreSpot.y) < PITCH.boxWidth / 2;
}

/** Returns the player who takes a free ball this tick, or null. */
export function findReceiver(ball, players, half) {
  const speed = Math.hypot(ball.vx, ball.vy);
  let best = null;
  let bestD = Infinity;
  for (const p of players) {
    if (p.stun > 0 || p.kickCooldown > 0) continue;
    const keeperHands = p.isKeeper && inOwnBox(p, half);
    const reach = keeperHands ? KEEPER_REACH : CONTROL_REACH;
    const maxZ = keeperHands ? 2.6 : 1.5;
    if (ball.z > maxZ) continue;
    if (!keeperHands && speed > 26) continue;
    const d = Math.hypot(ball.x - p.x, ball.y - p.y);
    if (d < reach && d < bestD) {
      best = p;
      bestD = d;
    }
  }
  return best;
}

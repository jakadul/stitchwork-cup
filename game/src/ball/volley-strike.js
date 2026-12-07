// Volleys: a ball dropping between knee and waist height near goal is struck first time by an attacker
// who meets it on the run. It carries the thread like any shot, and the cross that set it up is a stitch.
import { attackGoalX, PITCH } from '../pitch/pitch-geometry.js';
import { stitchOnReceive } from '../thread/possession-stitcher.js';
import { kickShot } from '../match/kick-ball.js';
import { pushTicker } from '../match/match-state.js';

const VOLLEY_REACH = 1.0;

/** Returns true when someone volleyed the ball this tick. */
export function tryVolley(state) {
  const ball = state.ball;
  const kick = ball.lastKick;
  if (ball.owner || !kick || !kick.lofted || kick.kind !== 'pass' || ball.z < 0.35 || ball.z > 1.2 || ball.vz > 0) return false;
  if (state.t - kick.t < 0.4) return false;
  const side = kick.by.side;
  if (side === state.humanSide) return false; // the player takes his own volleys with F
  const gx = attackGoalX(side, state.half);
  for (const p of state.teams[side].players) {
    if (p === kick.by || p.isKeeper || p.sentOff || p.stun > 0) continue;
    if (Math.hypot(p.x - ball.x, p.y - ball.y) > VOLLEY_REACH) continue;
    if (Math.hypot(gx - p.x, PITCH.centreSpot.y - p.y) > 15) continue;
    stitchOnReceive(state, p, kick);
    kickShot(state, p, { x: gx, y: PITCH.centreSpot.y + (state.rng.next() < 0.5 ? -2.4 : 2.4) });
    ball.vz = Math.min(ball.vz, 1.2);
    ball.lastKick.volley = true;
    pushTicker(state, `${p.name} VOLLEYS IT FIRST TIME`, side);
    return true;
  }
  return false;
}

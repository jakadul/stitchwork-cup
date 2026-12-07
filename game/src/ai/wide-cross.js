// Crosses from the wing in open play: a carrier wide in the last third with a teammate arriving in the
// box whips the ball in at head height. The cross is a pass like any other, so it carries the thread:
// a header met from a long weave is a loaded header. AERIAL players are looked for first.
import { attackGoalX, PITCH } from '../pitch/pitch-geometry.js';
import { kickPass } from '../match/kick-ball.js';
import { pushTicker } from '../match/match-state.js';

const WIDE = 13;
const DEEP = 24;

/** The teammate a wide carrier should cross to, or null if this is not a crossing position. */
export function crossTarget(state, carrier) {
  const gx = attackGoalX(carrier.side, state.half);
  if (Math.abs(carrier.x - gx) > DEEP || Math.abs(carrier.y - PITCH.centreSpot.y) < WIDE) return null;
  let best = null;
  let bestScore = 0.5;
  for (const m of state.teams[carrier.side].players) {
    if (m === carrier || m.isKeeper || m.sentOff) continue;
    const fromGoal = Math.hypot(m.x - gx, m.y - PITCH.centreSpot.y);
    if (fromGoal > 14 || fromGoal < 4) continue;
    let room = 9;
    for (const o of state.teams[1 - carrier.side].players) room = Math.min(room, Math.hypot(o.x - m.x, o.y - m.y));
    const score = room * 0.35 + (m.trait === 'AERIAL' ? 1.2 : 0) - Math.abs(fromGoal - 9) * 0.1;
    if (score > bestScore) {
      bestScore = score;
      best = m;
    }
  }
  return best;
}

/** Whips the cross in: flatter than a lofted pass so it meets a head in the box. */
export function whipCross(state, carrier, target) {
  kickPass(state, carrier, target);
  const ball = state.ball;
  ball.vz = Math.min(ball.vz, 6.8);
  ball.lastKick.cross = true;
  pushTicker(state, `${carrier.name} CROSSES FOR ${target.name}`, carrier.side);
}

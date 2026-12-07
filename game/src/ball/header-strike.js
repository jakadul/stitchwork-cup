// Heading: a lofted ball dropping through head height meets the nearest player under it. An attacker
// in the box nods it at goal (the cross that found him is a stitch, so a loaded cross makes a strong
// header); a defender heads it clear.
import { attackGoalX, PITCH } from '../pitch/pitch-geometry.js';
import { stitchOnReceive } from '../thread/possession-stitcher.js';
import { kickShot, kickClear } from '../match/kick-ball.js';
import { attackDir } from '../pitch/pitch-geometry.js';
import { pushTicker } from '../match/match-state.js';
import { hasTrait } from '../teams/player-traits.js';

const HEAD_LOW = 1.25;
const HEAD_HIGH = 2.55;
const HEAD_REACH = 1.15;

/** Returns true when someone headed the ball this tick. */
export function tryHeader(state) {
  const ball = state.ball;
  const kick = ball.lastKick;
  if (ball.owner || !kick || !kick.lofted || ball.z < HEAD_LOW || ball.z > HEAD_HIGH || ball.vz > 2) return false;
  if (state.t - kick.t < 0.3) return false; // it has to have travelled to be met
  let header = null;
  let bd = Infinity;
  for (const p of state.players) {
    if (p.isKeeper || p.sentOff || p.stun > 0 || p === kick.by) continue;
    const d = Math.hypot(p.x - ball.x, p.y - ball.y) - (hasTrait(p, 'AERIAL') ? 0.45 : 0);
    if (d < HEAD_REACH && d < bd) {
      bd = d;
      header = p;
    }
  }
  if (!header) return false;
  const gx = attackGoalX(header.side, state.half);
  const nearGoal = Math.hypot(gx - header.x, PITCH.centreSpot.y - header.y) < 17;
  header.jump = state.t;
  if (header.side === kick.by.side && nearGoal) {
    stitchOnReceive(state, header, kick);
    const aimY = PITCH.centreSpot.y + (state.rng.next() < 0.5 ? -2.6 : 2.6);
    kickShot(state, header, { x: gx, y: aimY });
    // A header has less pace than a struck shot, and it is driven down.
    ball.vx *= 0.62;
    ball.vy *= 0.62;
    ball.vz = -1.5;
    ball.lastKick.header = true;
    pushTicker(state, `${header.name} RISES AND HEADS FOR GOAL`, header.side);
    return true;
  }
  if (header.side !== kick.by.side) {
    stitchOnReceive(state, header, kick);
    kickClear(state, header, attackDir(header.side, state.half));
    pushTicker(state, `${header.name} HEADS IT CLEAR`, header.side);
    return true;
  }
  return false;
}

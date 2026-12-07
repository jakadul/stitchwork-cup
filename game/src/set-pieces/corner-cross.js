// Corners: the attacking side floods the box, the taker swings a lofted cross toward the penalty spot,
// and whoever meets it in the air heads it. A cross that finds a teammate's head is a stitch like any pass.
import { attackGoalX, PITCH } from '../pitch/pitch-geometry.js';
import { kickPass } from '../match/kick-ball.js';
import { pickRoutine, routineSpot, callRoutine } from './corner-routines.js';

/** Spots in the box the attackers run to while a corner is being taken. */
export function cornerRunSpot(p, state) {
  const gx = attackGoalX(p.side, state.half);
  const dir = gx === PITCH.length ? -1 : 1;
  const lanes = [-6, -2.5, 1, 4.5, 8];
  const lane = lanes[p.idx % lanes.length];
  return { x: gx + dir * (6 + (p.idx % 3) * 2.5), y: PITCH.centreSpot.y + lane };
}

/** The taker plays the routine: short to a nearby man, or a cross to the attacker best placed for it. */
export function crossFromCorner(state, taker) {
  const gx = attackGoalX(taker.side, state.half);
  const routine = pickRoutine(state, taker);
  callRoutine(state, taker, routine.name);
  if (routine.target) {
    kickPass(state, taker, routine.target);
    return true;
  }
  const zone = routineSpot(state, taker, routine.name);
  let best = null;
  let bestScore = -Infinity;
  for (const m of state.teams[taker.side].players) {
    if (m === taker || m.isKeeper || m.sentOff) continue;
    const fromGoal = Math.hypot(m.x - gx, m.y - PITCH.centreSpot.y);
    if (fromGoal > 18) continue;
    let room = 99;
    for (const o of state.teams[1 - taker.side].players) room = Math.min(room, Math.hypot(o.x - m.x, o.y - m.y));
    const score = room - Math.hypot(m.x - zone.x, m.y - zone.y) * 0.45 + (m.trait === 'AERIAL' ? 1.5 : 0);
    if (score > bestScore) {
      bestScore = score;
      best = m;
    }
  }
  if (!best) return false;
  kickPass(state, taker, best);
  const ball = state.ball;
  // A whipped corner: flatter and quicker than an ordinary lofted pass, so it arrives at head height.
  ball.vz = Math.min(ball.vz, 7.2);
  ball.lastKick.cross = true;
  return true;
}

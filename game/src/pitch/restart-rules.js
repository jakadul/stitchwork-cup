// Restarts: throw-ins, corners, goal kicks and kick-offs. Each places the ball and its taker, gives the
// taker the ball, and holds the other side back for a moment while the taker picks a pass.
import { PITCH, attackGoalX, outOfPlay } from './pitch-geometry.js';
import { anchorFor } from '../ai/formation-slide.js';

function nearest(players, spot) {
  let best = null;
  let bd = Infinity;
  for (const p of players) {
    if (p.isKeeper || p.sentOff) continue;
    const d = Math.hypot(p.x - spot.x, p.y - spot.y);
    if (d < bd) {
      bd = d;
      best = p;
    }
  }
  return best;
}

/** Works out the restart for a ball that left the pitch; null while it is still in. */
export function restartFor(state) {
  const ball = state.ball;
  const out = outOfPlay(ball);
  if (!out) return null;
  const lastSide = ball.lastKick?.by?.side ?? state.kickoffSide;
  if (out.kind === 'touch') {
    const side = 1 - lastSide;
    const spot = { x: Math.max(1, Math.min(PITCH.length - 1, ball.x)), y: out.side === 'near' ? 0 : PITCH.width };
    return { kind: 'THROW-IN', side, spot };
  }
  const end = out.end;
  const attackerOfEnd = attackGoalX(0, state.half) === end ? 0 : 1;
  if (lastSide === attackerOfEnd) {
    const side = 1 - attackerOfEnd;
    const spot = { x: end === 0 ? 5.5 : PITCH.length - 5.5, y: ball.y < PITCH.centreSpot.y ? 27 : 41 };
    return { kind: 'GOAL KICK', side, spot, keeper: true };
  }
  const spot = { x: end === 0 ? 0.6 : PITCH.length - 0.6, y: ball.y < PITCH.centreSpot.y ? 0.6 : PITCH.width - 0.6 };
  return { kind: 'CORNER', side: attackerOfEnd, spot };
}

import { clearTheBox } from '../set-pieces/penalty-kick.js';
import { buildWall } from '../set-pieces/free-kick-wall.js';
import { emit } from '../match/match-events.js';

/** Puts the ball and the taker in place for a restart. */
export function placeRestart(state, restart) {
  const team = state.teams[restart.side];
  const taker = restart.keeper ? team.players[0] : nearest(team.players, restart.spot);
  const ball = state.ball;
  ball.x = restart.spot.x;
  ball.y = restart.spot.y;
  ball.z = 0;
  ball.vx = ball.vy = ball.vz = 0;
  taker.x = restart.spot.x;
  taker.y = restart.spot.y;
  const gx = attackGoalX(restart.side, state.half);
  taker.facing = Math.atan2(PITCH.centreSpot.y - taker.y, gx - taker.x);
  ball.owner = taker;
  ball.lastKick = null;
  restart.taker = taker;
  state.restart = restart;
  // Opponents back off at least 6 m from the spot.
  for (const p of state.teams[1 - restart.side].players) {
    const d = Math.hypot(p.x - taker.x, p.y - taker.y);
    if (d < 6) {
      p.x += ((p.x - taker.x) / (d || 1)) * (6 - d);
      p.y += ((p.y - taker.y) / (d || 1)) * (6 - d);
    }
  }
  if (restart.kind === 'PENALTY') clearTheBox(state, restart);
  if (restart.kind === 'FREE KICK') restart.wall = buildWall(state, restart);
  if (restart.kind === 'CORNER') emit(state, 'corner', { side: restart.side });
}

/** Lines both sides up in their own halves with `side` on the centre spot. */
export function lineUpForKickoff(state, side) {
  for (const team of state.teams) {
    for (const p of team.players) {
      if (p.sentOff) continue;
      const a = anchorFor(p, state.half, 0.0);
      const ownGoal = attackGoalX(1 - p.side, state.half);
      const dir = ownGoal === 0 ? 1 : -1;
      const depth = Math.abs(a.x - ownGoal);
      p.x = ownGoal + dir * Math.min(depth * 0.78, PITCH.length / 2 - 1.5);
      p.y = a.y;
      p.vx = p.vy = 0;
      p.facing = dir > 0 ? 0 : Math.PI;
      p.stun = 0;
    }
  }
  const team = state.teams[side];
  const striker = team.players.filter((p) => !p.sentOff).slice(-1)[0];
  striker.x = PITCH.centreSpot.x - (attackGoalX(side, state.half) === 0 ? -0.6 : 0.6);
  striker.y = PITCH.centreSpot.y;
  const ball = state.ball;
  ball.x = PITCH.centreSpot.x;
  ball.y = PITCH.centreSpot.y;
  ball.z = 0;
  ball.vx = ball.vy = ball.vz = 0;
  ball.owner = striker;
  ball.lastKick = null;
  state.restart = { kind: 'KICK-OFF', side, spot: { ...PITCH.centreSpot }, taker: striker };
}

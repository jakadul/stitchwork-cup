// The computer carrier's choice, made a few times a second: shoot when the thread has loaded it or the
// goal is right there, pass when a lane is open or a presser is closing, otherwise carry the ball into
// space toward goal, away from the nearest opponent.
import { pickPass } from './pass-picker.js';
import { wantsToShoot, pickShotAim } from './shot-picker.js';
import { kickPass, kickShot, kickClear } from '../match/kick-ball.js';
import { wantsChip, chipOver } from '../ball/chip-shot.js';
import { crossTarget, whipCross } from './wide-cross.js';
import { attackGoalX, attackDir, PITCH } from '../pitch/pitch-geometry.js';
import { roomAround } from '../press/pass-lane-shadow.js';
import { progressOf } from './formation-slide.js';
import { tacticFor } from './team-tactics.js';
import { keeperDistributes } from './keeper-distribution.js';
import { onCounter } from './counter-attack.js';
import { returnOneTwo } from '../control/one-two.js';
import { crossFromCorner } from '../set-pieces/corner-cross.js';
import { penaltyAim } from '../set-pieces/penalty-kick.js';
import { wantsDirectFreeKick, strikeFreeKick } from '../set-pieces/free-kick-strike.js';

/** Runs the decision; returns the dribble direction {x, y} when it keeps the ball. */
export function carrierThink(state, carrier, dt) {
  carrier.think = (carrier.think ?? 0) - dt;
  if (returnOneTwo(state, carrier)) return null;
  if (carrier.isKeeper && !(state.restart && state.restart.taker === carrier)) {
    if (!keeperDistributes(state, carrier)) return { x: attackDir(carrier.side, state.half) * 0.12, y: 0 };
    return null;
  }
  const opponents = state.teams[1 - carrier.side].players;
  const pressure = roomAround(carrier, opponents);
  const restart = state.restart && state.restart.taker === carrier;
  if (carrier.think <= 0 || pressure < 1.6) {
    carrier.think = restart ? 0.9 : state.rng.range(0.3, 0.6) * (state.teams[carrier.side].thinkScale ?? 1);
    if (restart && state.restart.kind === 'PENALTY') {
      if (state.phaseTime < 1.8) return { x: 0, y: 0 };
      kickShot(state, carrier, penaltyAim(state, carrier));
      return null;
    }
    if (restart && state.phaseTime > 1.4 && wantsDirectFreeKick(state, carrier) && state.rng.next() < 0.6) {
      strikeFreeKick(state, carrier);
      return null;
    }
    if (restart && state.restart.kind === 'CORNER' && state.phaseTime > 1.2 && crossFromCorner(state, carrier)) return null;
    if (restart && state.restart.kind === 'CORNER' && state.phaseTime <= 1.2) return { x: 0, y: 0 };
    if (!restart && wantsToShoot(state, carrier)) {
      const aim = pickShotAim(state, carrier);
      kickShot(state, carrier, aim);
      if (wantsChip(state, carrier)) chipOver(state, carrier, aim);
      return null;
    }
    const held = state.t - (carrier.gotBallAt ?? state.t);
    const crossTo = restart ? null : crossTarget(state, carrier);
    if (crossTo && (held > 0.5 || pressure < 2.5)) {
      whipCross(state, carrier, crossTo);
      return null;
    }
    const option = pickPass(state, carrier);
    const urge = restart ? 1 : (pressure < 3 ? 0.9 : 0.2) + held * 0.35 + tacticFor(state, carrier.side).urge + (onCounter(state, carrier.side) ? 0.3 : 0);
    if (option && (option.score > 0.9 - urge || restart)) {
      kickPass(state, carrier, option.mate);
      return null;
    }
    if (pressure < 1.4 && progressOf(carrier, carrier.side, state.half) < 0.25) {
      kickClear(state, carrier, attackDir(carrier.side, state.half));
      return null;
    }
  }
  if (restart) return { x: 0, y: 0 };
  // Dribble toward goal, bending away from the nearest opponent.
  const gx = attackGoalX(carrier.side, state.half);
  let dx = gx - carrier.x;
  let dy = (PITCH.centreSpot.y - carrier.y) * 0.4;
  const l = Math.hypot(dx, dy) || 1;
  dx /= l;
  dy /= l;
  for (const o of opponents) {
    const ox = carrier.x - o.x;
    const oy = carrier.y - o.y;
    const d = Math.hypot(ox, oy);
    if (d < 5 && d > 0.01) {
      dx += (ox / d) * (5 - d) * 0.25;
      dy += (oy / d) * (5 - d) * 0.35;
    }
  }
  return { x: dx, y: dy };
}

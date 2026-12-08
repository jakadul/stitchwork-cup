// Every kick goes through here: passes, shots and clearances. It frees the ball, remembers who struck
// it and how (the thread reads that when the ball arrives), and spends a shot's stitches.
import { passVelocity, leadTarget } from '../ball/pass-weight.js';
import { shotVelocity, aimInsideGoal } from '../ball/shot-rise.js';
import { stitchesFor, cutThread } from '../thread/pass-thread-loom.js';
import { shotLoad } from '../thread/stitch-shot-charge.js';
import { playSound, pushTicker } from './match-state.js';
import { isOffsidePass } from '../rules/offside-flag.js';
import { breakWall } from '../set-pieces/free-kick-wall.js';
import { startShotTelemetry } from '../ball/shot-telemetry.js';
import { emit } from './match-events.js';
import { moveBoost } from '../thread/move-boost.js';

function release(state, kicker) {
  const ball = state.ball;
  ball.owner = null;
  kicker.hasBall = false;
  kicker.kickCooldown = 0.32;
  if (state.restart && state.restart.wall) breakWall(state);
  state.restart = null;
  if (state.phase === 'dead') state.phase = 'play';
}

/** A pass to a teammate, led onto his run. */
export function kickPass(state, kicker, mate) {
  const offside = isOffsidePass(state, kicker, mate);
  const to = leadTarget(kicker, mate);
  const v = passVelocity(kicker, to, state.weather, kicker.skill.pass);
  release(state, kicker);
  const ball = state.ball;
  ball.vx = v.vx;
  ball.vy = v.vy;
  ball.vz = v.vz;
  ball.spin = 0;
  ball.lastKick = { by: kicker, kind: 'pass', t: state.t, target: mate, lofted: v.lofted, offside };
  state.ledger[kicker.side].passes += 1;
  kicker.facing = Math.atan2(to.y - kicker.y, to.x - kicker.x);
  playSound(state, 'kick', v.lofted ? 0.8 : 0.5);
}

/** A shot loaded with the side's live thread; the thread is spent on it. */
export function kickShot(state, kicker, aimPoint) {
  const stitches = stitchesFor(state.thread, kicker.side);
  const aim = aimInsideGoal(aimPoint, kicker.side, state.half);
  const boost = moveBoost(state, kicker.side);
  const v = shotVelocity(kicker, aim, stitches, state.rng, boost ? boost.mult : 1);
  const setPiece = state.restart ? state.restart.kind : null;
  release(state, kicker);
  const ball = state.ball;
  ball.vx = v.vx;
  ball.vy = v.vy;
  ball.vz = v.vz;
  ball.spin = v.spin;
  startShotTelemetry(state, kicker, stitches, v.vx, v.vy, v.vz);
  const spent = cutThread(state.thread, 'shot', kicker, state.t);
  state.shotThread = { ...spent, side: kicker.side, t: state.t };
  ball.lastKick = { by: kicker, kind: 'shot', t: state.t, stitches, aim, fromX: kicker.x, fromY: kicker.y, penalty: setPiece === 'PENALTY', freeKick: setPiece === 'FREE KICK' };
  emit(state, 'shot', { side: kicker.side, name: kicker.name, stitches, x: kicker.x, y: kicker.y, setPiece });
  state.ledger[kicker.side].shots += 1;
  if (stitches < 2) state.ledger[kicker.side].unloadedShots += 1;
  kicker.facing = Math.atan2(aim.y - kicker.y, aim.x - kicker.x);
  const load = shotLoad(stitches);
  playSound(state, 'shot', 0.6 + stitches * 0.08);
  const lift = boost && boost.pct ? ` · ${boost.move.name} +${boost.pct}%` : '';
  pushTicker(state, `${kicker.name} SHOOTS · ${stitches} STITCH${stitches === 1 ? '' : 'ES'} ${load.label}${lift}`, kicker.side);
}

/** A hoofed clearance upfield and wide: no stitch, no aim, just distance. */
export function kickClear(state, kicker, dirX) {
  release(state, kicker);
  const ball = state.ball;
  const wide = state.rng.range(-0.6, 0.6);
  ball.vx = dirX * 19 * Math.cos(wide);
  ball.vy = 19 * Math.sin(wide);
  ball.vz = 8;
  ball.lastKick = { by: kicker, kind: 'clear', t: state.t };
  playSound(state, 'kick', 0.9);
}

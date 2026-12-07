// The ball on its own: it flies, bounces and drifts in the wind; it may be blocked, hit the frame, go
// in, go out for a restart, be headed, or be collected by whoever reaches it first.
import { stepBall } from '../ball/ball-flight.js';
import { findReceiver } from '../ball/ball-control.js';
import { tryHeader } from '../ball/header-strike.js';
import { tryVolley } from '../ball/volley-strike.js';
import { puddleDrag } from '../pitch/puddles.js';
import { tryBlock } from '../ball/shot-block.js';
import { goalScored, frameRebound } from '../pitch/goal-line-check.js';
import { restartFor, placeRestart } from '../pitch/restart-rules.js';
import { applyWind } from '../stadiums/wind-drift.js';
import { onPossession } from './possession-change.js';
import { scoreGoal } from './goal-scored.js';
import { pushTicker, playSound } from './match-state.js';

/** One tick for a free ball; returns true when a goal ended the tick. */
export function stepLooseBall(state, dt) {
  const ball = state.ball;
  const prevX = ball.x;
  const bounce = stepBall(ball, dt, state.weather);
  puddleDrag(ball, state.puddles, dt);
  applyWind(ball, state.wind, dt);
  tryBlock(state);
  if (bounce) playSound(state, 'bounce', 0.3);
  const frame = frameRebound(ball);
  if (frame) {
    playSound(state, 'post', 1);
    pushTicker(state, frame === 'bar' ? 'OFF THE BAR!' : 'OFF THE POST!');
    state.crowd.groan = 0.8;
  }
  const goalEnd = goalScored(ball, prevX);
  if (goalEnd !== null) {
    scoreGoal(state, goalEnd);
    return true;
  }
  const restart = restartFor(state);
  if (restart) {
    if (state.thread.stitches > 0) state.snaps.push({ ...state.thread, nodes: state.thread.nodes.slice(), reason: 'out', t: state.t });
    state.thread.side = -1;
    state.thread.nodes = [];
    state.thread.stitches = 0;
    state.shotThread = null;
    placeRestart(state, restart);
    state.phase = 'dead';
    state.phaseTime = 0;
    playSound(state, 'whistle', 0.5);
    pushTicker(state, `${restart.kind} · ${state.teams[restart.side].club.short}`, restart.side);
  } else if (state.phase === 'play' || state.phase === 'dead') {
    if (!tryHeader(state) && !tryVolley(state)) {
      const r = findReceiver(ball, state.players, state.half);
      if (r) onPossession(state, r);
    }
  }
  return false;
}

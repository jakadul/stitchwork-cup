// One fixed tick of the match (1/60 s): thinking, running, breathing, the ball, possession and the
// thread, tackles, goals and restarts, the crowd and the clock, in that order.
import { thinkSide } from '../ai/side-brain.js';
import { keeperMeetsShot } from '../ai/keeper-brain.js';
import { updateSelection, humanTick, winByTackle } from '../control/human-control.js';
import { stepBall } from '../ball/ball-flight.js';
import { dribbleBall, findReceiver } from '../ball/ball-control.js';
import { tryHeader } from '../ball/header-strike.js';
import { tryBlock } from '../ball/shot-block.js';
import { updateBreath, topSpeed } from '../breath/breath-bank.js';
import { stitchOnReceive } from '../thread/possession-stitcher.js';
import { frayWhileHeld } from '../thread/fray-on-hold.js';
import { ledgerStitch, ledgerSnap, ledgerGoal } from '../thread/thread-ledger.js';
import { TACKLE_REACH } from '../press/press-tackle.js';
import { refereedLunge } from '../rules/foul-whistle.js';
import { goalScored, frameRebound } from '../pitch/goal-line-check.js';
import { restartFor, placeRestart, lineUpForKickoff } from '../pitch/restart-rules.js';
import { attackGoalX, clampToPitch, PITCH } from '../pitch/pitch-geometry.js';
import { progressOf } from '../ai/formation-slide.js';
import { updateCrowd, crowdGoal, crowdGroan } from '../crowd/crowd-roar.js';
import { tickClock } from './match-clock.js';
import { matchFraction, matchMinute, pushTicker, playSound } from './match-state.js';
import { emit } from './match-events.js';
import { addStoppage } from './added-time.js';
import { considerSubs } from '../breath/tired-substitution.js';
import { moraleEvent, moraleRefill } from '../teams/morale-swing.js';
import { captainRally } from '../teams/captain-armband.js';
import { applyWind } from '../stadiums/wind-drift.js';
import { recordFrame } from '../replay/replay-recorder.js';
import { startReplay, stepReplay, skipReplay, REPLAY_SECONDS, REPLAY_SPEED } from '../replay/goal-replay.js';
import { celebrateGoal, endCelebration } from '../celebrate/goal-celebration.js';
import { updateChant } from '../crowd/crowd-chant.js';
import { updateCommentary } from '../commentary/commentator.js';
import { wearPitch } from '../pitch/pitch-wear.js';
import { countStitch } from '../stats/pass-network.js';
import { samplePositions } from '../stats/position-sampler.js';
import { maybeCounter } from '../ai/counter-attack.js';
import { cutThread } from '../thread/pass-thread-loom.js';

const ACCEL = 16;
/** The first kick-off waits while the camera shows both sides lined up. */
export const INTRO_SECONDS = 4;

function movePlayer(p, dt, frac, human, refill = 1) {
  p.stun = Math.max(0, p.stun - dt);
  p.kickCooldown = Math.max(0, p.kickCooldown - dt);
  p.tackleCooldown = Math.max(0, p.tackleCooldown - dt);
  const g = p.goal ?? { x: p.x, y: p.y, sprint: false };
  let dx = g.x - p.x;
  let dy = g.y - p.y;
  const d = Math.hypot(dx, dy);
  const sprint = g.sprint && d > 1.2;
  p.sprinting = sprint && p.breath > 0.02;
  const top = p.stun > 0 ? 0.6 : topSpeed(p, sprint);
  // Arrive: slow down inside the last couple of metres (not for the human, who stops on key release).
  const want = d < 0.15 ? 0 : human ? top : Math.min(top, d * 2.2);
  const tvx = d > 0 ? (dx / d) * want : 0;
  const tvy = d > 0 ? (dy / d) * want : 0;
  const k = Math.min(1, ACCEL * dt / Math.max(1, top));
  p.vx += (tvx - p.vx) * k * 2;
  p.vy += (tvy - p.vy) * k * 2;
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  clampToPitch(p, -1.5);
  const sp = Math.hypot(p.vx, p.vy);
  if (sp > 0.4 && !p.hasBall) p.facing = Math.atan2(p.vy, p.vx);
  else if (sp > 0.4 && p.hasBall && !human) p.facing = Math.atan2(p.vy, p.vx);
  p.stride = (p.stride ?? 0) + sp * dt * 1.6;
  updateBreath(p, p.sprinting, dt, frac, refill);
  if (p.sprinting) p.sprintTime = (p.sprintTime ?? 0) + dt;
}

function onPossession(state, receiver) {
  const ball = state.ball;
  const kick = ball.lastKick;
  if (receiver.isKeeper && kick && kick.kind === 'shot' && kick.by.side !== receiver.side) {
    const outcome = keeperMeetsShot(receiver, state);
    if (outcome === 'beaten') return;
    state.ledger[kick.by.side].onTarget += 1;
    receiver.saves = (receiver.saves ?? 0) + 1;
    pushTicker(state, outcome === 'held' ? `SAVED · ${receiver.name} HOLDS IT` : `PARRIED BY ${receiver.name}`, receiver.side);
    playSound(state, 'save', 0.8);
    state.crowd.groan = 0.5;
    state.shotThread = null;
    if (outcome === 'parried') {
      ball.lastKick = { by: receiver, kind: 'parry', t: state.t };
      return;
    }
  }
  if (kick && kick.kind === 'pass' && kick.offside && receiver === kick.target) {
    flagOffside(state, receiver);
    return;
  }
  ball.owner = receiver;
  receiver.hasBall = true;
  receiver.gotBallAt = state.t;
  const ev = stitchOnReceive(state, receiver, kick);
  if (ev.kind === 'stitch') {
    ledgerStitch(state.ledger, receiver.side, ev.stitches);
    if (kick && kick.by && kick.by.side === receiver.side) countStitch(state, kick.by, receiver);
    playSound(state, 'stitch', ev.stitches);
    if (ev.stitches >= 3) pushTicker(state, `${ev.stitches} STITCHES · SHOT LOADED`, receiver.side);
    if (ev.stitches >= 3) moraleEvent(state.teams[receiver.side], 'stitchRun', ev.stitches);
    if (ev.stitches >= 4) emit(state, 'thread', { side: receiver.side, stitches: ev.stitches, name: receiver.name });
  } else if (ev.kind === 'snap' && ev.snapped && ev.snapped.stitches > 0) {
    state.snaps.push(ev.snapped);
    receiver.snapsMade = (receiver.snapsMade ?? 0) + 1;
    maybeCounter(state, receiver);
    if (kick && kick.by && kick.by.side !== receiver.side) kick.by.snappedOn = (kick.by.snappedOn ?? 0) + 1;
    ledgerSnap(state.ledger, ev.snapped, progressOf(receiver, ev.snapped.side, state.half) < 0.5);
    pushTicker(state, `${receiver.name} CUTS IN · ${ev.snapped.stitches}-STITCH THREAD SNAPPED`, receiver.side);
    crowdGroan(state, ev.snapped.stitches);
    moraleEvent(state.teams[ev.snapped.side], 'snapped', ev.snapped.stitches);
    emit(state, 'snap', { side: receiver.side, name: receiver.name, stitches: ev.snapped.stitches, x: receiver.x, y: receiver.y });
    playSound(state, 'snap', 0.7);
  }
  if (kick && kick.kind === 'shot') state.shotThread = null;
}

function flagOffside(state, receiver) {
  const spent = cutThread(state.thread, 'offside', receiver, state.t);
  if (spent && spent.stitches > 0) state.snaps.push({ ...spent, side: receiver.side, reason: 'offside', t: state.t });
  state.ledger[receiver.side].offsides = (state.ledger[receiver.side].offsides ?? 0) + 1;
  emit(state, 'offside', { side: receiver.side, name: receiver.name, stitches: spent ? spent.stitches : 0 });
  playSound(state, 'whistle', 0.8);
  pushTicker(state, `OFFSIDE · ${receiver.name} · THE STITCH IS UNPICKED`, 1 - receiver.side);
  placeRestart(state, { kind: 'FREE KICK', side: 1 - receiver.side, spot: { x: receiver.x, y: receiver.y } });
  state.phase = 'dead';
  state.phaseTime = 0;
}

function scoreGoal(state, endX) {
  const side = attackGoalX(0, state.half) === endX ? 0 : 1;
  const team = state.teams[side];
  team.score += 1;
  const kick = state.ball.lastKick;
  const own = !kick || kick.by.side !== side;
  const scorer = own ? `${kick ? kick.by.name : 'UNKNOWN'} (OG)` : kick.by.name;
  if (!own) kick.by.goals += 1;
  const stitches = kick && kick.kind === 'shot' && !own ? kick.stitches : 0;
  const minute = Math.min(matchMinute(state) + 1, state.half === 1 ? 45 : 90);
  state.goals.push({ side, minute, scorer, stitches, score: [state.teams[0].score, state.teams[1].score] });
  ledgerGoal(state.ledger, side, stitches, minute, scorer, { penalty: !!(kick && kick.penalty && !own), header: !!(kick && kick.header && !own), freeKick: !!(kick && kick.freeKick && !own) });
  crowdGoal(state, side);
  state.fx.push({ kind: 'net', x: endX, y: state.ball.y, z: state.ball.z, t: state.t });
  state.banner = { kind: 'goal', side, scorer, stitches, minute, t: state.t };
  state.phase = 'goal';
  state.phaseTime = 0;
  state.kickoffSide = 1 - side;
  addStoppage(state, 'goal');
  moraleEvent(team, 'goal');
  moraleEvent(state.teams[1 - side], 'conceded');
  state.rallyDue = 1 - side;
  emit(state, 'goal', { side, name: scorer, stitches, own, penalty: !!(kick && kick.penalty), freeKick: !!(kick && kick.freeKick), header: !!(kick && kick.header) });
  playSound(state, 'goal', 1);
  celebrateGoal(state);
  pushTicker(state, `GOAL ${team.club.short} · ${scorer} ${minute}' · ${stitches}-STITCH THREAD`, side);
}

function aiTackles(state, presser, dt) {
  const owner = state.ball.owner;
  if (!presser || !owner || presser.tackleCooldown > 0 || presser.stun > 0) return;
  if (owner.isKeeper) return; // nobody tackles a keeper holding the ball
  if (Math.hypot(owner.x - presser.x, owner.y - presser.y) > TACKLE_REACH) return;
  if (state.rng.next() > dt * 4.5) return;
  const result = refereedLunge(state, presser, owner);
  if (result === 'won') winByTackle(state, presser, owner);
  else if (result === 'missed') state.ledger[presser.side].tacklesMissed += 1;
}

/** Advances the match by dt; `input` and `actions` come from the player. */
export function stepMatch(state, dt, input, actions) {
  if (state.paused || state.phase === 'halftime' || state.phase === 'fulltime') return;
  state.t += dt;
  state.phaseTime += dt;
  const frac = matchFraction(state);
  if (state.phase === 'goal') {
    for (const p of state.players) movePlayer(p, dt, frac, false);
    if (state.phaseTime > 2.4 && !state.replay) startReplay(state);
    if (state.replay && (actions ?? []).includes('confirm')) skipReplay(state);
    const replayOver = state.replay ? stepReplay(state, dt) : state.phaseTime > 2.4;
    if (replayOver || state.phaseTime > 2.6 + REPLAY_SECONDS / REPLAY_SPEED) {
      state.replay = null;
      state.tape = null;
      endCelebration(state);
      lineUpForKickoff(state, state.kickoffSide);
      if (state.rallyDue != null) captainRally(state, state.rallyDue);
      state.rallyDue = null;
      state.phase = 'kickoff';
      state.phaseTime = 0;
      state.banner = null;
    }
    updateCrowd(state, dt);
    updateChant(state, dt);
    updateCommentary(state);
    return;
  }
  const lineUpTime = state.half === 1 && state.goals.length === 0 ? INTRO_SECONDS : 1.1;
  if (state.phase === 'kickoff' && state.phaseTime > lineUpTime) {
    state.phase = 'dead';
    state.phaseTime = 0;
    playSound(state, 'whistle', 1);
  }
  const humanActions = state.phase === 'kickoff' ? [] : actions.filter((a) => a !== 'switch');
  if (state.humanSide >= 0) updateSelection(state, actions.includes('switch'));
  const human = state.humanSide >= 0 ? state.selected : null;
  const t0 = thinkSide(state, 0, human, dt);
  const t1 = thinkSide(state, 1, human, dt);
  if (human) humanTick(state, input, humanActions);
  // A restart taker the player controls kicks on his own if left too long.
  if (state.restart && state.restart.taker === human && state.phaseTime > 6 && state.phase === 'dead') {
    human.think = 0;
    thinkSide(state, human.side, null, dt);
  }
  const refill = [moraleRefill(state.teams[0]), moraleRefill(state.teams[1])];
  for (const p of state.players) movePlayer(p, dt, frac, p === human, refill[p.side]);
  if (state.phase === 'dead' && state.phaseTime < dt * 1.5) {
    considerSubs(state, 0);
    considerSubs(state, 1);
  }
  if (state.phase === 'play') {
    aiTackles(state, t0.presser, dt);
    aiTackles(state, t1.presser, dt);
  }
  const ball = state.ball;
  for (const p of state.players) {
    if (ball.owner === p) continue;
    p.hasBall = false;
  }
  if (ball.owner) {
    if (state.restart && state.phase !== 'kickoff') {
      ball.owner.x = state.restart.spot.x;
      ball.owner.y = state.restart.spot.y;
    }
    dribbleBall(ball, ball.owner);
    ball.owner.hasBall = true;
    state.ledger[ball.owner.side].possessionTicks += 1;
    if (frayWhileHeld(state.thread, ball.owner, state.t)) {
      state.ledger[ball.owner.side].frayed += 1;
      pushTicker(state, `HELD TOO LONG · THE THREAD FRAYS TO ${state.thread.stitches}`, ball.owner.side);
    }
  } else {
    const prevX = ball.x;
    const bounce = stepBall(ball, dt, state.weather);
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
      return;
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
      if (!tryHeader(state)) {
        const r = findReceiver(ball, state.players, state.half);
        if (r) onPossession(state, r);
      }
    }
  }
  state.snaps = state.snaps.filter((s) => state.t - s.t < 2.2);
  if (state.phase === 'play' || state.phase === 'dead') recordFrame(state);
  wearPitch(state, dt);
  if (state.phase === 'play') samplePositions(state, dt);
  updateCrowd(state, dt);
  updateChant(state, dt);
  updateCommentary(state);
  const whistle = tickClock(state, dt);
  if (whistle) {
    state.phase = whistle;
    state.phaseTime = 0;
    pushTicker(state, whistle === 'halftime' ? 'HALF TIME' : 'FULL TIME');
  }
}

/** Starts the second half: ends swap, the other side kicks off, legs get a little breath back. */
export function startSecondHalf(state) {
  state.half = 2;
  state.clock = 0;
  state.stoppage = 0;
  for (const p of state.players) p.breath = Math.min(1, p.breath + 0.35);
  lineUpForKickoff(state, 1);
  state.phase = 'kickoff';
  state.phaseTime = 0;
  state.thread.side = -1;
  state.thread.nodes = [];
  state.thread.stitches = 0;
}

export { PITCH };

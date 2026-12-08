// The ball arrives at a player: a keeper meets a shot (held, parried or beaten), an offside pass is
// flagged, and otherwise the receiver takes it and the thread stitches or snaps.
import { keeperMeetsShot } from '../ai/keeper-brain.js';
import { stitchOnReceive } from '../thread/possession-stitcher.js';
import { ledgerStitch, ledgerSnap } from '../thread/thread-ledger.js';
import { cutThread } from '../thread/pass-thread-loom.js';
import { placeRestart } from '../pitch/restart-rules.js';
import { progressOf } from '../ai/formation-slide.js';
import { crowdGroan } from '../crowd/crowd-roar.js';
import { moraleEvent } from '../teams/morale-swing.js';
import { countStitch } from '../stats/pass-network.js';
import { maybeCounter } from '../ai/counter-attack.js';
import { pushTicker, playSound } from './match-state.js';
import { emit } from './match-events.js';
import { planGap } from '../thread/counter-stitch.js';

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

export function onPossession(state, receiver) {
  const ball = state.ball;
  const kick = ball.lastKick;
  if (receiver.isKeeper && kick && kick.kind === 'shot' && kick.by.side !== receiver.side) {
    const outcome = keeperMeetsShot(receiver, state);
    if (outcome === 'beaten') return;
    state.ledger[kick.by.side].onTarget += 1;
    receiver.saves = (receiver.saves ?? 0) + 1;
    pushTicker(state, outcome === 'held' ? `SAVED · ${receiver.name} HOLDS IT` : `PARRIED BY ${receiver.name}`, receiver.side);
    playSound(state, outcome === 'parried' ? 'parry' : 'save', 0.8);
    state.crowd.groan = 0.5;
    state.shotThread = null;
    emit(state, 'save', { side: receiver.side, name: receiver.name, outcome, x: ball.x, y: ball.y });
    if (outcome === 'parried') {
      ball.lastKick = { by: receiver, kind: 'parry', t: state.t, shotKick: kick };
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
    if (ev.move) emit(state, 'move', { side: receiver.side, move: ev.move.name, stitches: ev.stitches, name: receiver.name });
    else if (ev.link && ev.link.id !== 'PASS') emit(state, 'link', { side: receiver.side, link: ev.link.id, stitches: ev.stitches, name: receiver.name, counter: ev.counter });
    if (ev.counter) pushTicker(state, `COUNTER-STITCH · ${ev.link.label} UNPICKS THE ${planGap(state, 1 - receiver.side).plan} · +2 = ${ev.stitches}`, receiver.side);
    else if (ev.stitches >= 3) pushTicker(state, `${ev.stitches} STITCHES · ${ev.move ? ev.move.name : 'SHOT LOADED'}`, receiver.side);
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

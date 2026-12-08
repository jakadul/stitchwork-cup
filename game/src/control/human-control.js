// The player's side: the selected footballer runs where the keys say, passes to the teammate nearest the
// mouse, shoots at the mouse (with every stitch of the thread behind it) and lunges to press with E.
import { maybeCounter } from '../ai/counter-attack.js';
import { heldDirection, sprintHeld } from './keyboard-mouse.js';
import { kickPass, kickShot } from '../match/kick-ball.js';
import { chipOver } from '../ball/chip-shot.js';
import { feint } from './feint-dodge.js';
import { TACKLE_REACH } from '../press/press-tackle.js';
import { SLIDE_REACH, refereedSlide } from '../press/slide-tackle.js';
import { triggerManualSub } from '../breath/manual-sub.js';
import { refereedLunge } from '../rules/foul-whistle.js';
import { snapOnTackle } from '../thread/possession-stitcher.js';
import { ledgerSnap } from '../thread/thread-ledger.js';
import { pushTicker, playSound } from '../match/match-state.js';
import { progressOf } from '../ai/formation-slide.js';
import { startOneTwo } from './one-two.js';

/** The selected player follows the ball when his side wins it; Q picks the outfielder nearest the ball. */
export function updateSelection(state, switchAsked) {
  const side = state.humanSide;
  const owner = state.ball.owner;
  if (owner && owner.side === side && !owner.isKeeper) {
    state.selected = owner;
    return;
  }
  const team = state.teams[side].players.filter((p) => !p.isKeeper && !p.sentOff);
  const sel = state.selected;
  const ball = state.ball;
  const dOf = (p) => Math.hypot(p.x - ball.x, p.y - ball.y);
  let nearest = team[0];
  for (const p of team) if (dOf(p) < dOf(nearest)) nearest = p;
  if (!sel || sel.isKeeper || sel.side !== side || switchAsked) {
    state.selected = switchAsked && nearest === sel ? team.filter((p) => p !== sel).sort((a, b) => dOf(a) - dOf(b))[0] : nearest;
    return;
  }
  // Hand over automatically when another man is much closer to a loose ball or the opposing carrier.
  if (dOf(nearest) + 7 < dOf(sel)) state.selected = nearest;
}

/** Applies held keys and queued actions to the selected player. */
export function humanTick(state, input, actions) {
  const p = state.selected;
  if (!p) return;
  const dir = heldDirection(input);
  const sprint = sprintHeld(input);
  p.goal = dir ? { x: p.x + dir.x * 5, y: p.y + dir.y * 5, sprint } : { x: p.x, y: p.y, sprint: false };
  if (dir && p.hasBall) p.facing = Math.atan2(dir.y, dir.x);
  const ball = state.ball;
  for (const a of actions) {
    if (a === 'pass' && ball.owner === p) {
      const mate = mateNearestAim(state, p);
      if (mate) kickPass(state, p, mate);
    } else if (a === 'onetwo' && ball.owner === p) {
      const mate = mateNearestAim(state, p);
      if (mate) startOneTwo(state, p, mate);
    } else if (a === 'shoot' && ball.owner === p) {
      kickShot(state, p, state.aim);
    } else if (a === 'chip' && ball.owner === p) {
      const aim = state.aim;
      kickShot(state, p, aim);
      chipOver(state, p, aim);
    } else if (a === 'feint' && ball.owner === p) {
      feint(state, p);
    } else if (a === 'press' && ball.owner && ball.owner.side !== p.side && p.tackleCooldown <= 0 && p.stun <= 0) {
      const carrier = ball.owner;
      if (Math.hypot(carrier.x - p.x, carrier.y - p.y) <= TACKLE_REACH) {
        const result = refereedLunge(state, p, carrier);
        if (result === 'won') winByTackle(state, p, carrier);
        else if (result === 'missed') {
          state.ledger[p.side].tacklesMissed += 1;
          pushTicker(state, `${p.name} LUNGES · MISSED`, p.side);
        }
      }
    } else if (a === 'slide' && ball.owner && ball.owner.side !== p.side && p.tackleCooldown <= 0 && p.stun <= 0) {
      const carrier = ball.owner;
      if (!carrier.isKeeper && Math.hypot(carrier.x - p.x, carrier.y - p.y) <= SLIDE_REACH) {
        const result = refereedSlide(state, p, carrier);
        if (result === 'won') winByTackle(state, p, carrier);
        else if (result === 'missed') pushTicker(state, `${p.name} SLIDES · MISSED`, p.side);
      }
    } else if (a === 'sub') {
      triggerManualSub(state, p.side);
    }
  }
}

/** The teammate standing nearest the mouse's spot on the pitch. */
export function mateNearestAim(state, p) {
  let best = null;
  let bd = Infinity;
  for (const m of state.teams[p.side].players) {
    if (m === p || m.sentOff) continue;
    const d = Math.hypot(m.x - state.aim.x, m.y - state.aim.y);
    if (d < bd) {
      bd = d;
      best = m;
    }
  }
  return best;
}

/** A won tackle: the ball changes hands and the carrier's thread snaps. Shared by both sides. */
export function winByTackle(state, winner, loser) {
  const ball = state.ball;
  ball.owner = winner;
  winner.hasBall = true;
  winner.gotBallAt = state.t;
  loser.hasBall = false;
  ball.lastKick = { by: winner, kind: 'tackle', t: state.t };
  const snapped = snapOnTackle(state, winner);
  if (snapped && snapped.stitches > 0) {
    state.snaps.push(snapped);
    winner.snapsMade = (winner.snapsMade ?? 0) + 1;
    maybeCounter(state, winner);
    loser.snappedOn = (loser.snappedOn ?? 0) + 1;
    ledgerSnap(state.ledger, snapped, progressOf(winner, loser.side, state.half) < 0.5);
    pushTicker(state, `${winner.name} SNAPS A ${snapped.stitches}-STITCH THREAD`, winner.side);
  } else pushTicker(state, `${winner.name} WINS IT`, winner.side);
  state.thread.side = winner.side;
  state.thread.nodes = [{ x: winner.x, y: winner.y, num: 0, by: winner.num }];
  state.thread.stitches = 0;
  state.thread.heldSince = state.t;
  state.ledger[winner.side].tackles += 1;
  winner.tacklesWon = (winner.tacklesWon ?? 0) + 1;
  playSound(state, 'tackle', 0.8);
}

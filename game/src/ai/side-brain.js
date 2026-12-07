// One tick of thinking for every computer-run player of a side: the carrier decides, the nearest man
// chases a loose ball, defenders press, cut the lane and mark goal-side, attackers find room and run.
import { shapeSpot } from './formation-slide.js';
import { supportSpot } from './off-ball-runs.js';
import { markingSpot } from './goal-side-marking.js';
import { keeperSpot } from './keeper-brain.js';
import { carrierThink } from './carrier-brain.js';
import { pickPass } from './pass-picker.js';
import { pickPressers, shouldSprintPress } from '../press/press-trap-picker.js';
import { cornerRunSpot } from '../set-pieces/corner-cross.js';
import { tacticFor } from './team-tactics.js';

function nearestTo(players, pt, skip) {
  let best = null;
  let bd = Infinity;
  for (const p of players) {
    if (p === skip || p.isKeeper || p.stun > 0) continue;
    const d = Math.hypot(p.x - pt.x, p.y - pt.y);
    if (d < bd) {
      bd = d;
      best = p;
    }
  }
  return best;
}

/** Writes p.goal = {x, y, sprint} for every player of `side` except `human`. */
export function thinkSide(state, side, human, dt) {
  const team = state.teams[side];
  const ball = state.ball;
  const owner = ball.owner;
  const dead = state.phase !== 'play';
  const ahead = { x: ball.x + ball.vx * 0.35, y: ball.y + ball.vy * 0.35 };
  const chaser = !owner && !dead ? nearestTo(team.players, ahead, null) : null;
  let presser = null;
  let cutter = null;
  let secondPresser = null;
  if (owner && owner.side !== side && !dead) {
    const lane = pickPass(state, owner);
    ({ presser, cutter } = pickPressers(team.players, owner, lane ? lane.mate : null));
    const plan = tacticFor(state, side);
    // A low block only goes to the carrier once he is close; a high press sends the lane-cutter too.
    if (presser && Math.hypot(presser.x - owner.x, presser.y - owner.y) > plan.pressReach) presser = null;
    if (plan.secondPresser && cutter && cutter.breath > 0.5 && Math.hypot(cutter.x - owner.x, cutter.y - owner.y) < 12) {
      secondPresser = cutter;
      cutter = null;
    }
  }
  for (const p of team.players) {
    if (p === human) continue;
    if (p.sentOff) {
      p.goal = { x: p.x, y: p.y, sprint: false };
      continue;
    }
    if (p.wallSpot && state.restart) {
      p.goal = { x: p.wallSpot.x, y: p.wallSpot.y, sprint: false };
      continue;
    }
    if (state.restart && state.restart.kind === 'PENALTY' && !p.isKeeper && owner !== p) {
      p.goal = { x: p.x, y: p.y, sprint: false };
      continue;
    }
    if (p.isKeeper && owner !== p) {
      const k = keeperSpot(p, state);
      p.goal = { x: k.x, y: k.y, sprint: k.dive };
      continue;
    }
    if (owner === p) {
      if (state.phase === 'kickoff' || state.phase === 'goal') {
        p.goal = { x: p.x, y: p.y, sprint: false };
        continue;
      }
      const dir = carrierThink(state, p, dt);
      if (dir) p.goal = { x: p.x + dir.x * 5, y: p.y + dir.y * 5, sprint: p.breath > 0.55 && dir.x !== 0 };
      else p.goal = { x: p.x, y: p.y, sprint: false };
      continue;
    }
    if (p === chaser && (side !== state.humanSide || !human)) {
      p.goal = { x: ahead.x, y: ahead.y, sprint: Math.hypot(ahead.x - p.x, ahead.y - p.y) < 22 && p.breath > 0.25 };
      continue;
    }
    if (p === secondPresser) {
      p.goal = { x: owner.x - (owner.x - p.x) * 0.3, y: owner.y - (owner.y - p.y) * 0.3, sprint: p.breath > 0.45 };
      continue;
    }
    if (p === presser) {
      p.goal = { x: owner.x, y: owner.y, sprint: shouldSprintPress(p, owner) };
      continue;
    }
    if (state.restart && state.restart.kind === 'CORNER' && state.restart.side === side && (p.role === 'FW' || p.role === 'MF' || p.idx === 2 || p.idx === 3)) {
      const spot = cornerRunSpot(p, state);
      p.goal = { ...spot, sprint: false };
      continue;
    }
    const zone = shapeSpot(p, state);
    if (p === cutter) {
      const lane = pickPass(state, owner);
      if (lane) {
        p.goal = { x: (owner.x + lane.mate.x) / 2, y: (owner.y + lane.mate.y) / 2, sprint: false };
        continue;
      }
    }
    if (owner && owner.side !== side) {
      const mark = markingSpot(p, zone, state);
      p.goal = mark ? { x: mark.x, y: mark.y, sprint: false } : { ...zone, sprint: false };
    } else {
      p.goal = { ...supportSpot(p, zone, state), sprint: false };
    }
  }
  return { presser };
}

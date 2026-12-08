// Slide tackle (key V): a longer, committed dive across the turf to snap a dangerous thread.
// Clean from in front or beside the carrier, almost always a foul and card risk from behind,
// leaving the tackler on the grass while turf spray kicks up behind his boots.
import { dist } from '../core/vec.js';
import { approachFront } from './press-tackle.js';
import { traitFactor } from '../teams/player-traits.js';
import { feintFactor } from '../control/feint-dodge.js';
import { bookPlayer } from '../rules/card-book.js';
import { placeRestart } from '../pitch/restart-rules.js';
import { foulRestart, inAttackingBox } from '../rules/penalty-area.js';
import { playsAdvantage } from '../rules/advantage-play.js';
import { maybeKnock } from '../rules/injury-knock.js';
import { addStoppage } from '../match/added-time.js';
import { emit } from '../match/match-events.js';
import { pushTicker, playSound } from '../match/match-state.js';

export const SLIDE_REACH = 3.35;
export const SLIDE_COOLDOWN = 1.6;
export const SLIDE_COMMIT = 0.52;
export const SLIDE_MISS_STUN = 1.15;
export const SLIDE_BREATH_COST = 0.13;

/** Win probability (0..1) for a committed slide challenge. */
export function slideChance(presser, carrier) {
  const d = dist(presser, carrier);
  if (d > SLIDE_REACH) return 0;
  const front = approachFront(presser, carrier);
  const legs = 0.5 + 0.5 * presser.breath;
  const skill = presser.skill.tackle - carrier.skill.dribble * 0.42 + 0.58;
  const reach = 1 - d / (SLIDE_REACH + 0.65);
  const breaker = traitFactor(presser, 'BREAKER', 1.28) * feintFactor(carrier);
  const angleBonus = front > 0.45 ? 0.52 + 0.42 * front : 0.25 + 0.45 * front;
  return Math.max(0.08, Math.min(0.92, angleBonus * legs * skill * (0.68 + 0.42 * reach) * breaker));
}

/** Foul probability on a slide tackle: clean from ahead, reckless from behind. */
export function slideFoulChance(presser, carrier, result, half = 1) {
  const front = approachFront(presser, carrier);
  const behind = front < 0.32 ? 0.88 : front < 0.52 ? 0.36 : 0.09;
  const tired = presser.breath < 0.22 ? 0.16 : 0;
  const boxCare = inAttackingBox(carrier.x, carrier.y, carrier.side, half) ? 0.55 : 1;
  const temper = presser.trait === 'HOTHEAD' ? 1.35 : 1;
  const base = result === 'won' ? behind * 0.45 : behind + tired + 0.14;
  return Math.min(0.96, base * boxCare * temper);
}

/** Kicks up turf droplets along the defender's sliding vector. */
export function spawnTurfSpray(state, presser, dirX, dirY) {
  const wet = state.weather && state.weather.wet ? 1 : 0;
  for (let i = 0; i < 8; i++) {
    const spread = (state.rng.next() - 0.5) * 0.8;
    const ang = Math.atan2(-dirY, -dirX) + spread;
    const sp = 2.2 + state.rng.next() * 3.8;
    state.fx.push({
      kind: 'turf',
      x: presser.x,
      y: presser.y,
      z: 0.12,
      vx: Math.cos(ang) * sp,
      vy: Math.sin(ang) * sp,
      vz: 1.4 + state.rng.next() * 2.1,
      wet,
      t: state.t,
    });
  }
}

/** Resolves a full refereed slide tackle: returns 'won', 'missed' or 'foul'. */
export function refereedSlide(state, presser, carrier) {
  const dx = carrier.x - presser.x;
  const dy = carrier.y - presser.y;
  const d = Math.hypot(dx, dy) || 1;
  const nx = dx / d;
  const ny = dy / d;
  presser.tackleCooldown = SLIDE_COOLDOWN;
  presser.breath = Math.max(0, presser.breath - SLIDE_BREATH_COST);
  presser.sliding = SLIDE_COMMIT;
  presser.slideDir = Math.atan2(ny, nx);
  presser.facing = presser.slideDir;
  presser.vx = nx * 8.6;
  presser.vy = ny * 8.6;
  spawnTurfSpray(state, presser, nx, ny);
  const won = state.rng.next() < slideChance(presser, carrier);
  const result = won ? 'won' : 'missed';
  if (won) carrier.stun = 0.55;
  else presser.stun = SLIDE_MISS_STUN;
  const fromBehind = approachFront(presser, carrier) < 0.35;
  if (state.rng.next() < slideFoulChance(presser, carrier, result, state.half)) {
    presser.fouls = (presser.fouls ?? 0) + 1;
    state.ledger[presser.side].fouls = (state.ledger[presser.side].fouls ?? 0) + 1;
    addStoppage(state, 'foul');
    if (playsAdvantage(state, carrier, presser, result)) {
      const card = bookPlayer(state, presser, fromBehind);
      emit(state, 'slide', { side: presser.side, by: presser.name, on: carrier.name, outcome: 'advantage', card });
      pushTicker(state, `LATE SLIDE BY ${presser.name} · ADVANTAGE${card ? ` · ${card}` : ''}`, carrier.side);
      playSound(state, 'whistle', 0.3);
      presser.stun = SLIDE_MISS_STUN;
      return 'missed';
    }
    playSound(state, 'whistle', 1);
    const card = bookPlayer(state, presser, fromBehind || result === 'missed');
    const restart = foulRestart(state, carrier);
    emit(state, 'slide', { side: presser.side, by: presser.name, on: carrier.name, outcome: 'foul', card, restart: restart.kind });
    emit(state, 'foul', { side: presser.side, by: presser.name, on: carrier.name, card, restart: restart.kind, x: carrier.x, y: carrier.y });
    if (restart.kind === 'PENALTY') {
      addStoppage(state, 'penalty');
      state.ledger[carrier.side].penaltiesWon = (state.ledger[carrier.side].penaltiesWon ?? 0) + 1;
    }
    pushTicker(state, `SLIDE FOUL · ${presser.name}${card ? ` · ${card}` : ''} · ${restart.kind}`, carrier.side);
    maybeKnock(state, carrier, fromBehind);
    if (state.thread.side === carrier.side) state.thread.heldSince = state.t;
    presser.stun = SLIDE_MISS_STUN;
    placeRestart(state, restart);
    state.phase = 'dead';
    state.phaseTime = 0;
    return 'foul';
  }
  emit(state, 'slide', { side: presser.side, by: presser.name, on: carrier.name, outcome: result });
  if (won) {
    state.ledger[presser.side].slidesWon = (state.ledger[presser.side].slidesWon ?? 0) + 1;
    presser.stun = 0.35;
  } else {
    state.ledger[presser.side].tacklesMissed += 1;
  }
  return result;
}

/** Ticks down a player's slide pose timer during player motion. */
export function tickSlide(p, dt) {
  if (p.sliding > 0) p.sliding = Math.max(0, p.sliding - dt);
}

/** Computer defenders choose a slide when a loaded thread threatens and the angle is clean. */
export function shouldAiSlide(state, presser, owner, dt, slideBias = 1) {
  if (!presser || !owner || owner.isKeeper || presser.tackleCooldown > 0 || presser.stun > 0) return false;
  if (inAttackingBox(owner.x, owner.y, owner.side, state.half)) return false;
  const d = dist(presser, owner);
  if (d < 2.0 || d > SLIDE_REACH) return false;
  if (approachFront(presser, owner) < 0.45) return false;
  const danger = state.thread.side === owner.side && state.thread.stitches >= 3 ? 1.8 : 0.7;
  return state.rng.next() < dt * 1.4 * danger * slideBias;
}

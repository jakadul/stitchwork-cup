// The referee's whistle on a lunge: a tackle from behind, or a tired lunge that misses, is often a foul.
// Pressing has a price: foul a carrier and his side restarts with a free kick where it happened.
import { approachFront, lungeTackle } from '../press/press-tackle.js';
import { bookPlayer } from './card-book.js';
import { placeRestart } from '../pitch/restart-rules.js';
import { foulRestart, inAttackingBox } from './penalty-area.js';
import { playsAdvantage } from './advantage-play.js';
import { emit } from '../match/match-events.js';
import { addStoppage } from '../match/added-time.js';
import { maybeKnock } from './injury-knock.js';
import { pushTicker, playSound } from '../match/match-state.js';

/** Chance the referee calls a foul on this lunge. */
export function foulChance(presser, carrier, result, half = 1) {
  const front = approachFront(presser, carrier);
  const behind = front < 0.3 ? 0.55 : front < 0.5 ? 0.2 : 0.04;
  const tired = presser.breath < 0.2 ? 0.15 : 0;
  // Defenders stay on their feet in their own box: a foul there costs a penalty.
  const care = inAttackingBox(carrier.x, carrier.y, carrier.side, half) ? 0.3 : 1;
  const temper = presser.trait === 'HOTHEAD' ? 1.5 : 1;
  return (result === 'won' ? behind * 0.5 : behind + tired) * care * temper;
}

/**
 * A full lunge with the referee watching: returns 'won', 'missed' or 'foul'. A foul stops play with a
 * free kick for the fouled side at the spot, and may bring a card.
 */
export function refereedLunge(state, presser, carrier) {
  const result = lungeTackle(presser, carrier, state.rng);
  if (state.rng.next() >= foulChance(presser, carrier, result, state.half)) return result;
  presser.fouls = (presser.fouls ?? 0) + 1;
  state.ledger[presser.side].fouls = (state.ledger[presser.side].fouls ?? 0) + 1;
  const fromBehind = approachFront(presser, carrier) < 0.3;
  addStoppage(state, 'foul');
  if (playsAdvantage(state, carrier, presser, result)) {
    const card = bookPlayer(state, presser, fromBehind);
    emit(state, 'advantage', { side: carrier.side, by: presser.name, on: carrier.name, card });
    state.ledger[carrier.side].advantages = (state.ledger[carrier.side].advantages ?? 0) + 1;
    pushTicker(state, `ADVANTAGE · PLAY ON${card ? ` · ${presser.name} ${card}` : ''}`, carrier.side);
    playSound(state, 'whistle', 0.3);
    presser.stun = 0.8;
    return 'missed';
  }
  playSound(state, 'whistle', 1);
  const card = bookPlayer(state, presser, fromBehind);
  const restart = foulRestart(state, carrier);
  emit(state, 'foul', { side: presser.side, by: presser.name, on: carrier.name, card, restart: restart.kind, x: carrier.x, y: carrier.y });
  if (restart.kind === 'PENALTY') {
    addStoppage(state, 'penalty');
    state.ledger[carrier.side].penaltiesWon = (state.ledger[carrier.side].penaltiesWon ?? 0) + 1;
  }
  pushTicker(state, `FOUL BY ${presser.name}${card ? ` · ${card}` : ''} · ${restart.kind}`, carrier.side);
  maybeKnock(state, carrier, fromBehind);
  if (state.thread.side === carrier.side) state.thread.heldSince = state.t;
  presser.stun = 0.8;
  placeRestart(state, restart);
  state.phase = 'dead';
  state.phaseTime = 0;
  return 'foul';
}

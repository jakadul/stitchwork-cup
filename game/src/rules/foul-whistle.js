// The referee's whistle on a lunge: a tackle from behind, or a tired lunge that misses, is often a foul.
// Pressing has a price: foul a carrier and his side restarts with a free kick where it happened.
import { approachFront, lungeTackle } from '../press/press-tackle.js';
import { bookPlayer } from './card-book.js';
import { placeRestart } from '../pitch/restart-rules.js';
import { pushTicker, playSound } from '../match/match-state.js';

/** Chance the referee calls a foul on this lunge. */
export function foulChance(presser, carrier, result) {
  const front = approachFront(presser, carrier);
  const behind = front < 0.3 ? 0.55 : front < 0.5 ? 0.2 : 0.04;
  const tired = presser.breath < 0.2 ? 0.15 : 0;
  return result === 'won' ? behind * 0.5 : behind + tired;
}

/**
 * A full lunge with the referee watching: returns 'won', 'missed' or 'foul'. A foul stops play with a
 * free kick for the fouled side at the spot, and may bring a card.
 */
export function refereedLunge(state, presser, carrier) {
  const result = lungeTackle(presser, carrier, state.rng);
  if (state.rng.next() >= foulChance(presser, carrier, result)) return result;
  presser.fouls = (presser.fouls ?? 0) + 1;
  state.ledger[presser.side].fouls = (state.ledger[presser.side].fouls ?? 0) + 1;
  playSound(state, 'whistle', 1);
  const card = bookPlayer(state, presser, approachFront(presser, carrier) < 0.3);
  pushTicker(state, `FOUL BY ${presser.name}${card ? ` · ${card}` : ''} · FREE KICK`, carrier.side);
  if (state.thread.side === carrier.side) state.thread.heldSince = state.t;
  presser.stun = 0.8;
  placeRestart(state, { kind: 'FREE KICK', side: carrier.side, spot: { x: carrier.x, y: carrier.y } });
  state.phase = 'dead';
  state.phaseTime = 0;
  return 'foul';
}

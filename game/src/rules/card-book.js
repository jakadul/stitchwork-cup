// The referee's notebook: a cynical foul from behind may earn a yellow card, a third foul always does; a second yellow
// sends the player off, and his side plays on a man short.
import { pushTicker } from '../match/match-state.js';

/** Books a player if this foul deserves it. Returns 'YELLOW CARD', 'SENT OFF' or null. */
export function bookPlayer(state, p, fromBehind) {
  const deserves = (fromBehind && state.rng.next() < 0.45) || (p.fouls ?? 0) >= 3;
  if (!deserves) return null;
  p.yellows = (p.yellows ?? 0) + 1;
  state.cards = state.cards ?? [];
  if (p.yellows >= 2) {
    sendOff(state, p);
    state.cards.push({ side: p.side, name: p.name, kind: 'red', t: state.t });
    return 'SENT OFF';
  }
  state.cards.push({ side: p.side, name: p.name, kind: 'yellow', t: state.t });
  return 'YELLOW CARD';
}

/** A sent-off player walks to the tunnel and takes no further part. */
export function sendOff(state, p) {
  p.sentOff = true;
  p.hasBall = false;
  p.stun = 9999;
  p.x = 52.5 + (p.side === 0 ? -6 : 6);
  p.y = -3.5;
  if (state.selected === p) state.selected = null;
  pushTicker(state, `${p.name} IS SENT OFF · ${state.teams[p.side].club.short} DOWN TO TEN`, p.side);
}

/** Players still on the pitch. */
export function onPitch(players) {
  return players.filter((p) => !p.sentOff);
}

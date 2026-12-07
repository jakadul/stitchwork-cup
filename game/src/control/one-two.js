// The one-two: R passes to the teammate nearest the cursor and asks for it straight back. If the
// passer keeps running into space, the teammate returns it first time: two passes, two stitches, and
// the presser left behind.
import { kickPass } from '../match/kick-ball.js';
import { pushTicker } from '../match/match-state.js';
import { laneShadow } from '../press/pass-lane-shadow.js';

export const WALL_SECONDS = 2.6;

/** Plays the first half of the one-two. */
export function startOneTwo(state, passer, mate) {
  kickPass(state, passer, mate);
  state.wallPass = { from: passer, mate, until: state.t + WALL_SECONDS };
}

/** Called when the wall player has the ball: returns true if he gave it straight back. */
export function returnOneTwo(state, carrier) {
  const w = state.wallPass;
  if (!w || w.mate !== carrier || state.t > w.until) return false;
  state.wallPass = null;
  const back = w.from;
  if (back.sentOff || laneShadow(carrier, back, state.teams[1 - carrier.side].players) > 0.4) return false;
  kickPass(state, carrier, back);
  pushTicker(state, `ONE-TWO · ${carrier.name} GIVES IT STRAIGHT BACK`, carrier.side);
  return true;
}

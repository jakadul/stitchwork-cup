// Penalties: the box is cleared, the keeper stands on his line, and the taker strikes from 11 metres.
// The fouled side's thread is not cut by the foul, so a penalty won at the end of a long move is struck
// with those stitches loaded. The keeper guesses a side; a loaded penalty beats even a right guess.
import { attackGoalX, PITCH } from '../pitch/pitch-geometry.js';
import { stitchesFor } from '../thread/pass-thread-loom.js';

/** Moves everyone except the taker and the keeper to the edge of the area. */
export function clearTheBox(state, restart) {
  const gx = attackGoalX(restart.side, state.half);
  const dir = gx === 0 ? 1 : -1;
  const edgeX = gx + dir * (PITCH.boxDepth + 2);
  let i = 0;
  for (const p of state.players) {
    if (p === restart.taker || p.sentOff) continue;
    if (p.isKeeper && p.side !== restart.side) {
      p.x = gx + dir * 0.4;
      p.y = PITCH.centreSpot.y;
      continue;
    }
    if (p.isKeeper) continue;
    if (Math.abs(p.x - gx) < PITCH.boxDepth + 1.5) {
      p.x = edgeX + dir * (i % 3);
      p.y = PITCH.centreSpot.y - 14 + (i % 10) * 3;
      i++;
    }
    p.vx = p.vy = 0;
  }
}

/** Where the AI taker aims: low into a corner, picked at random. */
export function penaltyAim(state, taker) {
  const gx = attackGoalX(taker.side, state.half);
  const side = state.rng.next() < 0.5 ? -1 : 1;
  return { x: gx, y: PITCH.centreSpot.y + side * 2.9 };
}

/** The keeper guesses a side when the penalty is struck. Returns the save chance for this kick. */
export function penaltySaveChance(state, keeper, kick) {
  const guess = keeper.penaltyGuess ?? (state.rng.next() < 0.5 ? -1 : 1);
  const went = Math.sign(kick.aim.y - PITCH.centreSpot.y) || 1;
  const loaded = (kick.stitches ?? 0) * 0.07;
  return guess === went ? Math.max(0.12, 0.55 - loaded) : 0.04;
}

/** Stitches a penalty will carry for the side taking it. */
export function penaltyLoad(state, side) {
  return stitchesFor(state.thread, side);
}

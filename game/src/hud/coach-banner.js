// The coach's banner under the thread meter, right of the ticker: one line, with numbers, on what the move in front of you
// is worth right now. Woven passes are priced against the keeper ("KEEPER HOLDS 38% · UNLOADED 86%"),
// a snapped thread credits the press, a held ball warns of the fray and empty legs say so. It is the
// thread rule explained by the match itself, as it happens.
import { panel, text } from './hud-text.js';
import { stitchesFor } from '../thread/pass-thread-loom.js';
import { shotLoad, keeperHoldChance } from '../thread/stitch-shot-charge.js';
import { frayProgress, FRAY_EVERY } from '../thread/fray-on-hold.js';
import { distanceToGoal } from '../pitch/pitch-geometry.js';
import { latestEvent } from '../match/match-events.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';

/** The line for this moment (for the human side, or the side in possession in a computer match). */
export function coachLine(state) {
  const side = state.humanSide >= 0 ? state.humanSide : Math.max(0, state.thread.side);
  const snap = latestEvent(state, ['snap'], 2.5);
  if (snap && snap.side === side && snap.stitches >= 2) {
    return { text: `${snap.name} SNAPS THEIR ${snap.stitches}-STITCH THREAD · THEIR LOADED SHOT IS GONE`, tone: 'good' };
  }
  const owner = state.ball.owner;
  const sel = state.selected;
  if (sel && sel.side === side && sel.breath < 0.25) {
    return { text: `${sel.name}: BREATH ${Math.round(sel.breath * 100)}% · STOP SPRINTING, LEGS REFILL AT A JOG`, tone: 'warn' };
  }
  if (!owner || owner.side !== side || owner.isKeeper) return null;
  const s = stitchesFor(state.thread, side);
  if (s > 0 && frayProgress(state.thread, state.t) > 0.6) {
    const left = Math.max(0, FRAY_EVERY * (1 - frayProgress(state.thread, state.t)));
    return { text: `HELD TOO LONG · PASS IN ${left.toFixed(1)} s OR A STITCH FRAYS`, tone: 'warn' };
  }
  if (s >= 2) {
    const d = distanceToGoal(owner, side, state.half);
    if (d > 34) return { text: `${s} PASSES WOVEN · SHOT ${shotLoad(s).label} · KEEP SHAPING, NOT CHASING`, tone: 'good' };
    const loaded = Math.round(keeperHoldChance(s, d) * 100);
    const plain = Math.round(keeperHoldChance(0, d) * 100);
    return { text: `${s} PASSES WOVEN · SHOT ${shotLoad(s).label} FROM ${Math.round(d)} M · KEEPER HOLDS ${loaded}% (UNLOADED ${plain}%)`, tone: 'good' };
  }
  return null;
}

export function drawCoachBanner(ctx, state) {
  const line = coachLine(state);
  if (!line) return;
  // Sits right of the ticker strip, under the thread meter.
  let size = 13;
  ctx.font = `900 ${size}px "Trebuchet MS", sans-serif`;
  if (ctx.measureText(line.text).width > 610) size = 11;
  ctx.font = `900 ${size}px "Trebuchet MS", sans-serif`;
  const w = Math.min(640, ctx.measureText(line.text).width + 30);
  const x = 1008 - w;
  const edge = line.tone === 'warn' ? '#ff9a5a' : THREAD_COLOURS[state.humanSide >= 0 ? state.humanSide : 0];
  panel(ctx, x, 64, w, 26, 'rgba(10,14,30,0.9)', edge);
  text(ctx, line.text, x + w / 2, 77, size, line.tone === 'warn' ? '#ffd0b0' : '#fff6cf', 'center', 900);
}

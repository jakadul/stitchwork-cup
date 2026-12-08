// Choosing the pass that keeps the thread alive: forward progress is good, room around the receiver is
// good, an opponent standing in the lane is bad, and a ball that would snap the thread is worst.
import { laneShadow, roomAround } from '../press/pass-lane-shadow.js';
import { progressOf } from './formation-slide.js';
import { isOffsidePass } from '../rules/offside-flag.js';
import { tacticFor } from './team-tactics.js';
import { isRunner } from './through-ball-runs.js';
import { previewStitchLink } from '../thread/stitch-links.js';
import { planGap } from '../thread/counter-stitch.js';

/** Scores every teammate as a pass target; returns {mate, score} for the best one. */
export function pickPass(state, carrier) {
  const mates = state.teams[carrier.side].players;
  const opponents = state.teams[1 - carrier.side].players;
  const myU = progressOf(carrier, carrier.side, state.half);
  const maxPass = tacticFor(state, carrier.side).maxPass;
  // A pass that finds the gap in their plan sews two stitches (counter-stitch.js), so it is worth a little risk.
  const gapLink = planGap(state, 1 - carrier.side).link;
  let best = null;
  let bestScore = -Infinity;
  for (const m of mates) {
    if (m === carrier || m.stun > 0 || m.sentOff) continue;
    const d = Math.hypot(m.x - carrier.x, m.y - carrier.y);
    if (d < 6 || d > maxPass) continue;
    if (m.isKeeper && myU > 0.3) continue;
    const progress = (progressOf(m, carrier.side, state.half) - myU) * 105;
    const room = Math.min(9, roomAround(m, opponents));
    const shadow = laneShadow(carrier, m, opponents);
    const flagged = progress > 0 && isOffsidePass(state, carrier, m) ? 0.45 : 0;
    const run = isRunner(state, m) && state.t - m.runFrom > 0.9 ? 0.7 : 0;
    const counter = previewStitchLink(state, carrier, m).id === gapLink ? 0.45 : 0;
    const score = run + counter - flagged + progress * 0.07 + room * 0.16 - shadow * 2.6 - (d > 28 ? 0.5 : 0) - (m.isKeeper ? 1 : 0);
    if (score > bestScore) {
      bestScore = score;
      best = m;
    }
  }
  return best ? { mate: best, score: bestScore } : null;
}

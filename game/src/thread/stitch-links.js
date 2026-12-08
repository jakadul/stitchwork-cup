// Classifies every completed pass into one of six named stitch link types:
// PASS, ONE-TWO, THROUGH, SWITCH, WALL, or CROSS. Each link carries its own colour pill along
// the woven thread and awards bonus charge toward loading the shot.
import { attackGoalX } from '../pitch/pitch-geometry.js';

export const STITCH_LINKS = {
  PASS: { id: 'PASS', label: 'PASS', bonus: 0, bg: '#2f9e44', fg: '#ffffff' },
  'ONE-TWO': { id: 'ONE-TWO', label: 'ONE-TWO', bonus: 0.12, bg: '#f59f00', fg: '#141414' },
  THROUGH: { id: 'THROUGH', label: 'THROUGH', bonus: 0.16, bg: '#ffd43b', fg: '#141414' },
  SWITCH: { id: 'SWITCH', label: 'SWITCH', bonus: 0.15, bg: '#22b8cf', fg: '#0a1820' },
  WALL: { id: 'WALL', label: 'WALL', bonus: 0.14, bg: '#ff922b', fg: '#141414' },
  CROSS: { id: 'CROSS', label: 'CROSS', bonus: 0.18, bg: '#ff6b6b', fg: '#ffffff' },
};

export const STITCH_LINK_TYPES = Object.keys(STITCH_LINKS);

/** Classifies a completed pass from `passer` to `receiver` based on geometry, timing and pressure. */
export function classifyStitchLink(state, passer, receiver, kick) {
  if (!passer || !receiver) return STITCH_LINKS.PASS;
  const gx = attackGoalX(receiver.side, state.half);
  const dir = gx > 52.5 ? 1 : -1;
  const dx = (receiver.x - passer.x) * dir;
  const dy = Math.abs(receiver.y - passer.y);
  const nodes = state.thread.nodes;
  // Cross: from wide flank into the penalty area.
  const fromWide = passer.y < 15 || passer.y > 53;
  const intoBox = Math.abs(receiver.x - gx) < 20 && receiver.y > 16 && receiver.y < 52;
  if (fromWide && intoBox && dy >= 10) return STITCH_LINKS.CROSS;
  // Switch of play: wide lateral ball across flanks.
  if (dy >= 20) return STITCH_LINKS.SWITCH;
  // One-two: quick return ball back to the player who passed 2 knots ago.
  if (nodes.length >= 2) {
    const prev = nodes[nodes.length - 2];
    if (prev && prev.by === receiver.num && state.t - (state.thread.lastStitchAt ?? 0) < 3.4) {
      return STITCH_LINKS['ONE-TWO'];
    }
  }
  // Wall pass: quick first-touch layoff under close opponent pressure.
  const opp = state.teams[1 - passer.side].players;
  const nearOpp = opp.some((o) => !o.isKeeper && Math.hypot(o.x - passer.x, o.y - passer.y) < 6.5);
  const quickTouch = state.t - (passer.gotBallAt ?? 0) < 1.8;
  if (nearOpp && quickTouch && Math.hypot(receiver.x - passer.x, receiver.y - passer.y) < 19) {
    return STITCH_LINKS.WALL;
  }
  // Through ball: incisive forward pass breaking lines into space.
  if (dx >= 12.5 || (kick && kick.lofted && dx >= 8)) return STITCH_LINKS.THROUGH;
  return STITCH_LINKS.PASS;
}

/** Previews what kind of stitch link passing to `mate` right now will create. */
export function previewStitchLink(state, carrier, mate) {
  if (!carrier || !mate) return STITCH_LINKS.PASS;
  return classifyStitchLink(state, carrier, mate, null);
}

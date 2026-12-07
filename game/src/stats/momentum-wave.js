// The momentum wave: the match cut into five-minute slices, each slice scored for who was pushing
// (shots, stitches woven, corners won, threads snapped from the other side). Drawn above and below a
// centre line, it shows when the thread was ours and when it was theirs.

const WEIGHT = { shot: 3, thread: 0.6, corner: 1.5, snap: 1.2, goal: 4, offside: 0.4, foul: -0.3 };
export const SLICE_MINUTES = 5;

/** Per-slice push for each side: [{ minute, push: [a, b] }, ...] up to the current minute. */
export function momentumSlices(state) {
  const slices = [];
  for (let m = 0; m < 90; m += SLICE_MINUTES) slices.push({ minute: m, push: [0, 0] });
  for (const e of state.events ?? []) {
    const w = WEIGHT[e.kind];
    if (!w || e.side == null || e.side < 0) continue;
    const i = Math.min(slices.length - 1, Math.floor(e.minute / SLICE_MINUTES));
    const size = e.kind === 'thread' ? Math.max(1, e.stitches ?? 1) : 1;
    // A snap event belongs to the side that won the ball.
    slices[i].push[e.side] += w * size;
  }
  return slices;
}

/** -1..1 per slice: positive when side 0 pushed, negative when side 1 did. */
export function momentumLine(state) {
  return momentumSlices(state).map((s) => {
    const total = s.push[0] + s.push[1];
    return { minute: s.minute, v: total > 0 ? (s.push[0] - s.push[1]) / Math.max(6, total) : 0 };
  });
}

/** The slice each side pushed hardest in, for the stats caption. */
export function peakSlices(state) {
  const line = momentumLine(state);
  let hi = line[0];
  let lo = line[0];
  for (const s of line) {
    if (s.v > hi.v) hi = s;
    if (s.v < lo.v) lo = s;
  }
  return [hi, lo];
}

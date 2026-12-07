// The shot map: every shot from the match log, where it was struck from, how many stitches loaded it
// and how it ended, ready to draw as dots sized by the load.

export function shotsOf(state, side) {
  const events = state.events ?? [];
  const shots = [];
  for (let i = 0; i < events.length; i++) {
    const e = events[i];
    if (e.kind !== 'shot' || e.side !== side) continue;
    const next = events.slice(i + 1, i + 6).find((n) => n.kind === 'goal' || n.kind === 'shot');
    const scored = next && next.kind === 'goal' && next.side === side && next.t - e.t < 4;
    const flip = (side === 0) !== (e.half === 1);
    shots.push({ x: flip ? 105 - e.x : e.x, y: flip ? 68 - e.y : e.y, stitches: e.stitches, scored, minute: e.minute });
  }
  return shots;
}

/** Share of a side's shots that carried 3 or more stitches. */
export function loadedShare(state, side) {
  const s = shotsOf(state, side);
  return s.length ? s.filter((x) => x.stitches >= 3).length / s.length : 0;
}

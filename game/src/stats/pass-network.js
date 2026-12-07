// The loom map's data: who stitched to whom. Every completed pass that adds a stitch is counted per
// passer → receiver pair, by shirt number, for each side.

export function createNetwork() {
  return [new Map(), new Map()];
}

/** Counts one stitch from `from` to `to`. */
export function countStitch(state, from, to) {
  const net = state.network ?? (state.network = createNetwork());
  const key = `${from.num}>${to.num}`;
  const m = net[from.side];
  m.set(key, (m.get(key) ?? 0) + 1);
  from.stitchesMade = (from.stitchesMade ?? 0) + 1;
  to.stitchesTaken = (to.stitchesTaken ?? 0) + 1;
}

/** The links of one side, heaviest first: [{from, to, n}]. */
export function linksOf(state, side) {
  const m = state.network ? state.network[side] : new Map();
  return [...m.entries()]
    .map(([k, n]) => {
      const [from, to] = k.split('>').map(Number);
      return { from, to, n };
    })
    .sort((a, b) => b.n - a.n);
}

/** Total stitches a player was part of (made or taken). */
export function involvement(p) {
  return (p.stitchesMade ?? 0) + (p.stitchesTaken ?? 0);
}

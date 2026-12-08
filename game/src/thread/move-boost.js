// A named move lifts the next shot. While the move is fresh (7 s), the side's shot leaves faster by the
// move's own bonus (+12% to +18%, named-moves.js). The six-stitch FULL LOOM ROCKET is already the top
// load (x2.2), so it adds no extra pace. The banner over the stands and the shot ticker read it from here.
export const MOVE_FRESH_SECONDS = 7;

/** The live named-move boost for `side`, or null: { move, pct, mult, left }. */
export function moveBoost(state, side) {
  const m = state.activeMove;
  if (!m || m.id === 'FULL_LOOM' || m.side !== side || state.t - m.t > MOVE_FRESH_SECONDS) return null;
  const hit = /\+(\d+)%/.exec(m.bonus ?? '');
  const pct = hit ? Number(hit[1]) : 0;
  return { move: m, pct, mult: 1 + pct / 100, left: MOVE_FRESH_SECONDS - (state.t - m.t) };
}

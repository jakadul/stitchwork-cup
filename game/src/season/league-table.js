// The league table. Three points for a win, one for a draw, and the Thread League's own rule: a LOOM
// POINT for any side that weaves a thread of five stitches or more in a match, win or lose. Ties on
// points go to goal difference, then to total stitches woven.

export function createTable(ids) {
  return ids.map((id) => ({ id, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, loom: 0, stitches: 0, pts: 0 }));
}

function row(table, id) {
  return table.find((r) => r.id === id);
}

/** Records one result. `longest` and `woven` are each side's longest thread and total stitches. */
export function recordResult(table, homeId, awayId, hg, ag, longest = [0, 0], woven = [0, 0]) {
  const sides = [
    [row(table, homeId), hg, ag, longest[0], woven[0]],
    [row(table, awayId), ag, hg, longest[1], woven[1]],
  ];
  for (const [r, f, a, lng, wv] of sides) {
    if (!r) continue;
    r.p += 1;
    r.gf += f;
    r.ga += a;
    r.stitches += wv;
    if (f > a) {
      r.w += 1;
      r.pts += 3;
    } else if (f === a) {
      r.d += 1;
      r.pts += 1;
    } else r.l += 1;
    if (lng >= 5) {
      r.loom += 1;
      r.pts += 1;
    }
  }
}

/** The table in order. */
export function standings(table) {
  return table.slice().sort((a, b) => b.pts - a.pts || b.gf - b.ga - (a.gf - a.ga) || b.stitches - a.stitches || b.gf - a.gf);
}

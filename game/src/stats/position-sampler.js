// Average positions: twice a second every player's spot is added up, so the loom map can place each
// shirt where he actually played (not where the formation said he would).

export function samplePositions(state, dt) {
  state.sampleClock = (state.sampleClock ?? 0) + dt;
  if (state.sampleClock < 0.5) return;
  state.sampleClock = 0;
  for (const p of state.players) {
    if (p.sentOff) continue;
    // Store in "attacking right" terms so both halves add up the same way.
    const flip = (p.side === 0) !== (state.half === 1);
    p.sumX = (p.sumX ?? 0) + (flip ? 105 - p.x : p.x);
    p.sumY = (p.sumY ?? 0) + (flip ? 68 - p.y : p.y);
    p.samples = (p.samples ?? 0) + 1;
  }
}

/** A player's average spot, attacking left to right. */
export function averageSpot(p) {
  if (!p.samples) return { x: p.slot ? p.slot.u * 105 : 52.5, y: p.slot ? p.slot.v * 68 : 34 };
  return { x: p.sumX / p.samples, y: p.sumY / p.samples };
}

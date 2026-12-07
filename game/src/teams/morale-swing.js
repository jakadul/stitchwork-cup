// Morale: a side's belief swings with the match. Goals lift it, conceding drops it, long threads build
// it and snapped ones chip at it. High morale refills breath a little faster; low morale slower.

export function createMorale() {
  return 0.55;
}

function clamp(v) {
  return Math.max(0.1, Math.min(1, v));
}

/** Adjusts morale for a match event. */
export function moraleEvent(team, kind, size = 1) {
  const delta = { goal: 0.18, conceded: -0.14, stitchRun: 0.012 * size, snapped: -0.01 * size, save: 0.03, card: -0.04 }[kind] ?? 0;
  team.morale = clamp((team.morale ?? 0.55) + delta);
  return team.morale;
}

/** Multiplier on a player's breath refill from his side's morale (0.85..1.15), times any training boost. */
export function moraleRefill(team) {
  return (0.85 + 0.3 * (team.morale ?? 0.55)) * (team.refillBoost ?? 1);
}

/** A word for the morale bar. */
export function moraleWord(team) {
  const m = team.morale ?? 0.55;
  return m > 0.8 ? 'FLYING' : m > 0.6 ? 'BELIEVING' : m > 0.4 ? 'STEADY' : m > 0.25 ? 'RATTLED' : 'SINKING';
}

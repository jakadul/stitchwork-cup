// Thread doctrine: each team instruction tunes how the side balances stitching passes, pressing
// triggers, slide challenges and defensive compactness around the thread rule.

export const DOCTRINES = {
  WEAVE: {
    id: 'WEAVE',
    tagline: 'Patient triangles · +1.0 s before fray · extra pass before shooting',
    frayGrace: 1.0,
    slideBias: 0.75,
    blockBonus: 1.0,
    pressHeight: 0.52,
    counterBurst: 1.0,
  },
  DIRECT: {
    id: 'DIRECT',
    tagline: 'Early vertical balls · shoots 1 stitch sooner · quick breaks',
    frayGrace: -0.3,
    slideBias: 1.0,
    blockBonus: 0.95,
    pressHeight: 0.56,
    counterBurst: 1.15,
  },
  'HIGH PRESS': {
    id: 'HIGH PRESS',
    tagline: 'Double press traps · bold slides to snap threads · heavier breath burn',
    frayGrace: 0,
    slideBias: 1.45,
    blockBonus: 0.92,
    pressHeight: 0.72,
    counterBurst: 1.1,
  },
  'LOW BLOCK': {
    id: 'LOW BLOCK',
    tagline: 'Compact box defence · extra shot blocks · saves breath for late counters',
    frayGrace: 0.25,
    slideBias: 0.85,
    blockBonus: 1.28,
    pressHeight: 0.34,
    counterBurst: 1.2,
  },
};

/** Returns the active thread doctrine for `side`. */
export function doctrineFor(state, side) {
  const team = state.teams[side];
  const key = team && team.tactic ? team.tactic : 'WEAVE';
  return DOCTRINES[key] ?? DOCTRINES.WEAVE;
}

/** Effective seconds before a held ball frays one stitch under the carrier's doctrine. */
export function frayWindowFor(state, side) {
  const base = 4.0;
  return Math.max(2.8, base + doctrineFor(state, side).frayGrace);
}

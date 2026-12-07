// Traits: a few players in every squad have one thing they do better (or worse) than their rating says.
// Each trait changes exactly one rule, and the module that runs that rule asks hasTrait().
export const TRAITS = {
  LOOM: { label: 'LOOM', note: 'his held ball frays 50% slower' },
  ENGINE: { label: 'ENGINE', note: 'sprints on 30% less breath' },
  BREAKER: { label: 'BREAKER', note: 'tackles win 25% more often' },
  ROCKET: { label: 'ROCKET', note: 'shots leave 8% faster' },
  AERIAL: { label: 'AERIAL', note: 'meets crosses from further away' },
  SWEEPER: { label: 'SWEEPER', note: 'keeper holds more shots' },
  HOTHEAD: { label: 'HOTHEAD', note: 'fouls half again as often' },
};

const BY_ROLE = {
  GK: ['SWEEPER'],
  DF: ['BREAKER', 'AERIAL', 'HOTHEAD', 'ENGINE'],
  MF: ['LOOM', 'ENGINE', 'BREAKER', 'HOTHEAD'],
  FW: ['ROCKET', 'AERIAL', 'LOOM', 'ENGINE'],
};

/** Gives about half of a squad one trait each, by role. */
export function assignTraits(squad, rng) {
  for (const p of squad) {
    const pool = BY_ROLE[p.role] ?? [];
    const odds = p.isKeeper ? 0.5 : 0.45;
    p.trait = pool.length && rng.next() < odds ? rng.pick(pool) : null;
  }
  return squad;
}

export function hasTrait(p, name) {
  return !!p && p.trait === name;
}

/** Multiplier one trait puts on one number (1 when the player lacks it). */
export function traitFactor(p, name, factor) {
  return hasTrait(p, name) ? factor : 1;
}

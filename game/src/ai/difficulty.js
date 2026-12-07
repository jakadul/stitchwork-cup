// Difficulty: how sharp the computer side is. It shifts the opposition's skills and how quickly its
// players react; the thread rules are the same at every level.
export const LEVELS = [
  { name: 'AMATEUR', skill: -0.1, think: 1.5, keeper: -0.08 },
  { name: 'PRO', skill: 0, think: 1, keeper: 0 },
  { name: 'LEGEND', skill: 0.07, think: 0.75, keeper: 0.06 },
];

export function levelByIndex(i) {
  return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, i))];
}

/** Applies a level to the computer side's squad and bench. */
export function applyDifficulty(team, level) {
  team.level = level.name;
  team.thinkScale = level.think;
  for (const p of [...team.players, ...(team.bench ?? [])]) {
    for (const k of Object.keys(p.skill)) {
      const bias = k === 'reflex' && p.isKeeper ? level.keeper : level.skill;
      p.skill[k] = Math.max(0.15, Math.min(1, p.skill[k] + bias));
    }
  }
}

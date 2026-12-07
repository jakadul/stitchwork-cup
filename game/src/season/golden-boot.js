// The Golden Boot: every league goal is credited to a named player. Goals on the pitch go to whoever
// scored them; goals in the simulated matches go to a player of the scoring club, forwards most often,
// so the race reads like a real one.
import { clubById } from '../teams/clubs.js';
import { rosterNames } from '../teams/club-roster.js';

const ROLE_WEIGHT = { FW: 6, MF: 3, DF: 1, GK: 0 };

function credit(season, key, name, clubId, n = 1) {
  season.scorers = season.scorers ?? {};
  const row = season.scorers[key] ?? { key, name, clubId, goals: 0 };
  row.goals += n;
  season.scorers[key] = row;
}

/** Files the goals of the match the user played (own goals are not credited). */
export function fileMatchScorers(season, state) {
  for (const e of state.events ?? []) {
    if (e.kind !== 'goal' || e.own) continue;
    const team = state.teams[e.side];
    const p = [...team.players, ...(team.bench ?? [])].find((q) => q.name === e.name);
    if (p && p.key) credit(season, p.key, p.name, team.club.id);
  }
}

/** Gives a simulated club's goals to its players, weighted by role. */
export function fileSimScorers(season, clubId, goals, rng) {
  if (!goals) return;
  const names = rosterNames(clubById(clubId));
  const total = names.reduce((s, p) => s + (ROLE_WEIGHT[p.role] ?? 1), 0);
  for (let g = 0; g < goals; g++) {
    let r = rng.next() * total;
    const p = names.find((q) => (r -= ROLE_WEIGHT[q.role] ?? 1) < 0) ?? names[names.length - 1];
    credit(season, p.key, p.name, clubId);
  }
}

/** The leading scorers, most goals first. */
export function topScorers(season, n = 5) {
  return Object.values(season.scorers ?? {}).sort((a, b) => b.goals - a.goals || a.name.localeCompare(b.name)).slice(0, n);
}

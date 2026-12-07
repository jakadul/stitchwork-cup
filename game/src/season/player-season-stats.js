// A season's numbers for every player of the user's club: appearances, goals, cards and the average
// match rating. The squad screen lists them, and the season review names the player of the season.
import { rateSide } from '../stats/player-ratings.js';

/** Files the user's side (side 0) of a finished league match. */
export function fileSeasonStats(season, state) {
  season.stats = season.stats ?? {};
  const team = state.teams[0];
  const rated = new Map(rateSide(state, 0).map((r) => [r.p, r.rating]));
  const played = [...team.players, ...(team.subbedOff ?? [])];
  const seen = new Set();
  for (const p of played) {
    if (!p.key || seen.has(p.key)) continue;
    seen.add(p.key);
    const row = season.stats[p.key] ?? { key: p.key, name: p.name, num: p.num, role: p.role, apps: 0, goals: 0, yellows: 0, reds: 0, ratingSum: 0 };
    row.apps += 1;
    row.goals += p.goals ?? 0;
    row.ratingSum += rated.get(p) ?? 6;
    season.stats[p.key] = row;
  }
  for (const e of state.events ?? []) {
    if (e.kind !== 'card' || e.side !== 0) continue;
    const p = played.find((q) => q.name === e.name);
    const row = p && season.stats[p.key];
    if (!row) continue;
    if (e.colour === 'red') row.reds += 1;
    else row.yellows += 1;
  }
}

/** Average rating, or null before a first appearance. */
export function averageRating(row) {
  return row && row.apps ? row.ratingSum / row.apps : null;
}

/** The user's player with the best average over at least half the rounds played. */
export function playerOfTheSeason(season) {
  const rows = Object.values(season.stats ?? {});
  const minApps = Math.max(1, Math.floor(season.round / 2));
  return rows.filter((r) => r.apps >= minApps).sort((a, b) => averageRating(b) - averageRating(a))[0] ?? null;
}

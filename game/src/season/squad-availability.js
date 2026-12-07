// Who can play: a red card sits a player out of the next league match, a third yellow of the season
// does the same, and a knock keeps him out for one to three rounds. The league screen lists them, and
// the match-day team sheet sends the bench on in their place.
import { clubById } from '../teams/clubs.js';

export const YELLOWS_FOR_BAN = 3;

function ensure(season) {
  season.out = season.out ?? {};
  season.yellows = season.yellows ?? {};
  return season;
}

function keyByName(state, side, name) {
  const team = state.teams[side];
  const p = [...team.players, ...(team.bench ?? [])].find((q) => q.name === name);
  return p && p.key ? { key: p.key, name: p.name, clubId: team.club.id, isKeeper: p.isKeeper } : null;
}

/** Counts one round served: every absence gets one round shorter. Call before filing a new match. */
export function serveRound(season) {
  ensure(season);
  for (const [key, entry] of Object.entries(season.out)) {
    entry.rounds -= 1;
    if (entry.rounds <= 0) delete season.out[key];
  }
}

/** Reads a finished match's cards and knocks into the season's list of absences. */
export function fileAvailability(season, state, rng) {
  ensure(season);
  for (const e of state.events ?? []) {
    if (e.kind !== 'card' && e.kind !== 'injury') continue;
    const who = keyByName(state, e.side, e.name);
    if (!who || who.isKeeper) continue;
    const base = { name: who.name, clubId: who.clubId };
    if (e.kind === 'injury') {
      season.out[who.key] = { ...base, why: 'INJURED', rounds: rng.int(1, 3) };
    } else if (e.colour === 'red') {
      season.out[who.key] = { ...base, why: 'SUSPENDED · RED CARD', rounds: 1 };
    } else {
      season.yellows[who.key] = (season.yellows[who.key] ?? 0) + 1;
      if (season.yellows[who.key] >= YELLOWS_FOR_BAN) {
        season.yellows[who.key] = 0;
        season.out[who.key] = { ...base, why: `SUSPENDED · ${YELLOWS_FOR_BAN} YELLOWS`, rounds: 1 };
      }
    }
  }
}

/** Sends the bench on for anyone missing this match; returns the names who sat out. */
export function applyAvailability(team, season) {
  if (!season || !season.out) return [];
  const missing = [];
  team.players.forEach((p, i) => {
    const entry = season.out[p.key];
    if (!entry || p.isKeeper) return;
    const benchIdx = team.bench.findIndex((b) => b.benchRole === p.role && !season.out[b.key]);
    const pick = benchIdx >= 0 ? benchIdx : team.bench.findIndex((b) => !season.out[b.key]);
    if (pick < 0) return;
    const [sub] = team.bench.splice(pick, 1);
    Object.assign(sub, { idx: p.idx, role: p.role, slot: p.slot, isKeeper: false, x: p.x, y: p.y, vx: 0, vy: 0, facing: p.facing, breath: 1, sprinting: false, hasBall: false, stun: 0, kickCooldown: 0, tackleCooldown: 0, run: p.run });
    team.players[i] = sub;
    missing.push(`${p.name} (${entry.why})`);
  });
  return missing;
}

/** Lines for the league screen: who is out, why and for how long, the user's club first. */
export function squadNews(season, limit = 4) {
  ensure(season);
  const rows = Object.values(season.out).map((e) => ({ ...e, mine: e.clubId === season.user }));
  rows.sort((a, b) => Number(b.mine) - Number(a.mine) || b.rounds - a.rounds);
  return rows.slice(0, limit).map((e) => `${clubById(e.clubId).short} · ${e.name} · ${e.why} · ${e.rounds} ${e.rounds === 1 ? 'MATCH' : 'MATCHES'}`);
}

/** How many yellows a player carries toward a ban (for the team sheet). */
export function yellowsCarried(season, key) {
  return season && season.yellows ? season.yellows[key] ?? 0 : 0;
}

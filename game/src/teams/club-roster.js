// Every club keeps the same sixteen players all season: eleven starters and five on the bench, built
// from the club's own seed. That is what lets a booking, an injury or a scoring run follow a player
// from one match to the next, and why the title can promise 768 named players (48 clubs x 16).
import { buildSquad } from './squad-build.js';
import { buildBench } from './bench.js';

/** A stable number from the club's id. */
export function clubSeed(club) {
  let h = 2166136261;
  for (const ch of club.id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return (h >>> 0) % 99991 + 1;
}

/** A player's name across the season: club and shirt number. */
export function playerKey(club, p) {
  return `${club.id}#${p.num}`;
}

/** The club's eleven and its bench, the same every time this club takes the field. */
export function clubRoster(club, side) {
  const seed = clubSeed(club);
  const players = buildSquad(club, side, seed);
  const bench = buildBench(club, side, seed + 7);
  for (const p of [...players, ...bench]) p.key = playerKey(club, p);
  return { players, bench };
}

/** Name and role of every one of the sixteen, for screens that list a club without a match. */
export function rosterNames(club) {
  const { players, bench } = clubRoster(club, 0);
  return [...players, ...bench].map((p) => ({ key: p.key, name: p.name, num: p.num, role: p.benchRole ?? p.role, trait: p.trait }));
}

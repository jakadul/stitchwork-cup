// Manual substitution (key B): brings the freshest matching bench player onto the pitch for the most
// exhausted or injured outfielder, keeping pressing legs crisp for the closing twenty minutes.
import { MAX_SUBS, makeSub } from './tired-substitution.js';
import { playSound } from '../match/match-state.js';

/** How many substitutions remain for `team`. */
export function subsRemaining(team) {
  if (!team || !team.bench) return 0;
  return Math.max(0, Math.min(team.bench.length, MAX_SUBS - (team.subsUsed ?? 0)));
}

/** Picks the most tired or injured eligible outfielder on `team`. */
export function mostSpentOutfielder(state, team) {
  const hurt = team.players.find((p) => p.injured && !p.sentOff && !p.isKeeper && p !== state.ball.owner);
  if (hurt) return hurt;
  let worst = null;
  for (const p of team.players) {
    if (p.isKeeper || p.sentOff || p === state.ball.owner) continue;
    if (!worst || p.breath < worst.breath) worst = p;
  }
  return worst;
}

/** Picks the bench player who best matches `role`, favouring higher pace and breath. */
function pickBenchForRole(bench, role) {
  const same = bench.filter((b) => b.benchRole === role);
  const pool = same.length ? same : bench;
  return pool[0] ?? null;
}

/** Triggers a tactical substitution for `side` immediately; returns the incoming player or null. */
export function triggerManualSub(state, side) {
  const team = state.teams[side];
  if (!team || subsRemaining(team) <= 0) return null;
  const off = mostSpentOutfielder(state, team);
  if (!off) return null;
  const on = pickBenchForRole(team.bench, off.role);
  if (!on) return null;
  const fresh = makeSub(state, team, off, on);
  if (fresh) {
    state.subToast = {
      side,
      club: team.club.short,
      on: `${fresh.num} ${fresh.name}`,
      off: `${off.num} ${off.name}`,
      left: subsRemaining(team),
      t: state.t,
    };
    playSound(state, 'whistle', 0.45);
  }
  return fresh;
}

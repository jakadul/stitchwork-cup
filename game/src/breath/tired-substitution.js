// Substitutions: from the hour mark the manager looks at his side's breath. The most spent outfield
// player (under a third of a bank) goes off for a fresh one of the same kind from the bench, three
// changes at most. Fresh legs press harder late on, when the refill rate is lowest.
import { pushTicker, matchMinute } from '../match/match-state.js';
import { emit } from '../match/match-events.js';
import { addStoppage } from '../match/added-time.js';

export const MAX_SUBS = 3;

function bestFromBench(bench, role) {
  return bench.find((b) => b.benchRole === role) ?? bench[0] ?? null;
}

/** Swaps `off` for `on`: the new man takes his slot, number of the shirt and place on the pitch. */
export function makeSub(state, team, off, on) {
  const i = team.players.indexOf(off);
  const fresh = {
    ...on,
    idx: off.idx,
    slot: off.slot,
    role: off.role,
    x: off.x,
    y: off.y,
    vx: 0,
    vy: 0,
    facing: off.facing,
    breath: 1,
    sprinting: false,
    hasBall: false,
    stun: 0,
    kickCooldown: 0,
    tackleCooldown: 0,
    run: off.run,
    goals: 0,
    cameOn: matchMinute(state),
  };
  team.players[i] = fresh;
  state.players[state.players.indexOf(off)] = fresh;
  team.bench.splice(team.bench.indexOf(on), 1);
  team.subsUsed = (team.subsUsed ?? 0) + 1;
  team.subbedOff = [...(team.subbedOff ?? []), off];
  if (state.selected === off) state.selected = null;
  addStoppage(state, 'sub');
  emit(state, 'sub', { side: team.side, on: fresh.name, off: off.name });
  pushTicker(state, `SUB ${team.club.short} · ${fresh.name} ON FOR ${off.name}`, team.side);
  return fresh;
}

/** Called now and then during play; makes at most one change for a side. */
export function considerSubs(state, side) {
  const team = state.teams[side];
  const autoCap = matchMinute(state) < 82 ? MAX_SUBS - 1 : MAX_SUBS;
  if (!team.bench || (team.subsUsed ?? 0) >= autoCap) return null;
  if (state.phase !== 'dead' && state.phase !== 'kickoff') return null;
  const hurt = team.players.find((p) => p.injured && !p.sentOff && p !== state.ball.owner && !p.isKeeper);
  if (!hurt && matchMinute(state) < 58) return null;
  let worst = hurt ?? null;
  for (const p of team.players) {
    if (hurt) break;
    if (p.isKeeper || p.sentOff || p === state.ball.owner || p === state.selected) continue;
    if (p.breath < 0.33 && (!worst || p.breath < worst.breath)) worst = p;
  }
  if (!worst) return null;
  const on = bestFromBench(team.bench, worst.role);
  if (!on) return null;
  return makeSub(state, team, worst, on);
}

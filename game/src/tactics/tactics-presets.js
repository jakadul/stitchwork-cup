// Live formation & tactical preset manager: switches a side's shape (4-3-3, 4-4-2, 4-2-3-1, 3-5-2)
// and thread doctrine mid-match, reassigning outfielder anchor slots smoothly without resetting play.
import { FORMATION_NAMES, formationSlots } from '../teams/formations.js';
import { TACTIC_ORDER } from '../ai/team-tactics.js';
import { pushTicker } from '../match/match-state.js';
import { emit } from '../match/match-events.js';

export const PRESET_FORMATIONS = FORMATION_NAMES;
export const PRESET_TACTICS = TACTIC_ORDER;

/** Applies a new formation name to `team`, remapping every outfielder's slot & role in place. */
export function applyFormation(state, side, formationName) {
  const team = state.teams[side];
  if (!team || !FORMATION_NAMES.includes(formationName)) return false;
  const slots = formationSlots(formationName);
  team.formation = formationName;
  team.club = { ...team.club, formation: formationName };
  for (let i = 0; i < team.players.length && i < slots.length; i++) {
    const p = team.players[i];
    if (p.isKeeper) continue;
    p.slot = slots[i];
    p.role = slots[i].role;
  }
  emit(state, 'tactic', { side, formation: formationName, tactic: team.tactic ?? 'WEAVE' });
  pushTicker(state, `${team.club.short} SWITCHES TO ${formationName}`, side);
  return true;
}

/** Applies a new tactical instruction to `team` and logs it on the ticker. */
export function applyTactic(state, side, tacticName) {
  const team = state.teams[side];
  if (!team || !TACTIC_ORDER.includes(tacticName)) return false;
  team.tactic = tacticName;
  emit(state, 'tactic', { side, formation: team.formation ?? team.club.formation, tactic: tacticName });
  pushTicker(state, `${team.club.short} PLAN · ${tacticName}`, side);
  return true;
}

/** Cycles formation for `side` to the next preset. */
export function cycleFormation(state, side) {
  const team = state.teams[side];
  const cur = team.formation ?? team.club.formation ?? '4-3-3';
  const next = FORMATION_NAMES[(FORMATION_NAMES.indexOf(cur) + 1) % FORMATION_NAMES.length];
  applyFormation(state, side, next);
  return next;
}

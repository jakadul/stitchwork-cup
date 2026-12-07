// The captain: the best all-round outfield player wears the armband. When his side concedes he rallies
// them: every teammate gets a gulp of breath back and morale steadies.
import { pushTicker } from '../match/match-state.js';
import { moraleEvent } from './morale-swing.js';

export function pickCaptain(team) {
  let best = null;
  let bestScore = -1;
  for (const p of team.players) {
    if (p.isKeeper) continue;
    const s = p.skill.pass + p.skill.tackle + p.skill.pace;
    if (s > bestScore) {
      bestScore = s;
      best = p;
    }
  }
  for (const p of team.players) p.captain = p === best;
  return best;
}

/** After conceding: the captain claps his hands together and the side finds its legs. */
export function captainRally(state, side) {
  const team = state.teams[side];
  const cap = team.players.find((p) => p.captain && !p.sentOff);
  if (!cap) return false;
  for (const p of team.players) p.breath = Math.min(1, p.breath + 0.08);
  moraleEvent(team, 'stitchRun', 4);
  pushTicker(state, `CAPTAIN ${cap.name} RALLIES ${team.club.short}`, side);
  return true;
}

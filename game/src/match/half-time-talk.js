// The half-time team talk: two speeches picked by the score, each with its price printed on the card.
// The speech changes the side's instructions, morale and how fast breath refills for the second half.
// The computer's side gives its own talk too: chasing the game it throws men forward.
import { pushTicker } from './match-state.js';

const TALKS = {
  behind: [
    { label: 'THROW EVERYONE FORWARD', lines: ['PLAYS HIGH PRESS', 'MORALE +8', 'BREATH REFILLS 10% SLOWER'], tactic: 'HIGH PRESS', morale: 0.08, refill: 0.9 },
    { label: 'KEEP WEAVING, IT WILL COME', lines: ['PLAYS WEAVE', 'MORALE +2', 'BREATH REFILLS 5% FASTER'], tactic: 'WEAVE', morale: 0.02, refill: 1.05 },
  ],
  ahead: [
    { label: 'SHUT UP SHOP', lines: ['PLAYS LOW BLOCK', 'MORALE -2', 'BREATH REFILLS 10% FASTER'], tactic: 'LOW BLOCK', morale: -0.02, refill: 1.1 },
    { label: 'GO FOR THE KILL', lines: ['PLAYS DIRECT', 'MORALE +5', 'SHOTS COME A STITCH SOONER'], tactic: 'DIRECT', morale: 0.05, refill: 1 },
  ],
  level: [
    { label: 'ONE MORE STITCH EVERY TIME', lines: ['PLAYS WEAVE', 'MORALE +4', 'LONGER THREADS, LATER SHOTS'], tactic: 'WEAVE', morale: 0.04, refill: 1 },
    { label: 'PRESS THEM HIGHER', lines: ['PLAYS HIGH PRESS', 'MORALE +6', 'BREATH REFILLS 8% SLOWER'], tactic: 'HIGH PRESS', morale: 0.06, refill: 0.92 },
  ],
};

/** The two talks on offer to a side at half time. */
export function talksFor(state, side) {
  const diff = state.teams[side].score - state.teams[1 - side].score;
  return TALKS[diff < 0 ? 'behind' : diff > 0 ? 'ahead' : 'level'];
}

/** Gives a talk to a side: instructions, morale and breath refill for the second half. */
export function giveTalk(state, side, choice) {
  const talk = talksFor(state, side)[choice];
  if (!talk) return null;
  const team = state.teams[side];
  team.tactic = talk.tactic;
  team.refillBoost = (team.refillBoost ?? 1) * talk.refill;
  team.morale = Math.max(0.1, Math.min(1, (team.morale ?? 0.55) + talk.morale));
  pushTicker(state, `${team.club.short} TEAM TALK: ${talk.label}`, side);
  return talk;
}

/** Both sides' talks as the second half starts: the user's pick, or the computer's by the score. */
export function settleTalks(state) {
  for (const side of [0, 1]) {
    if (state.talkGiven && state.talkGiven[side]) continue;
    const human = side === state.humanSide;
    const choice = human ? state.talkChoice ?? -1 : 0;
    if (choice >= 0) giveTalk(state, side, choice);
    state.talkGiven = state.talkGiven ?? [false, false];
    state.talkGiven[side] = true;
  }
}

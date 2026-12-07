// The press conference after a league match: one question chosen by what just happened (a red card, a
// loss, a draw, a win, a five-stitch thread), and two answers. Each answer has a price the user can
// read before choosing: morale for the next match, how fast breath refills, the instructions either
// side plays, or a chance the league fines a point.

const QUESTIONS = {
  red: {
    q: (c) => `${c.redName} WAS SENT OFF. DOES HE STILL HAVE YOUR TRUST?`,
    answers: [
      { label: 'HE STAYS MY MAN', lines: ['MORALE +7 NEXT MATCH', 'HE STILL MISSES ONE MATCH'], effect: { morale: 0.07 } },
      { label: 'HE LET THE CLUB DOWN', lines: ['MORALE -5 NEXT MATCH', 'SIDE KEEPS ITS SHAPE: LOW BLOCK'], effect: { morale: -0.05, tactic: 'LOW BLOCK', refill: 1.06 } },
    ],
  },
  loss: {
    q: (c) => `BEATEN ${c.score}. WHAT WENT WRONG OUT THERE?`,
    answers: [
      { label: 'THE REFEREE COST US', lines: ['MORALE +6 NEXT MATCH', '35% CHANCE: LEAGUE FINES 1 POINT'], effect: { morale: 0.06, fineChance: 0.35 } },
      { label: 'WE STOPPED PASSING', lines: ['MORALE -4 NEXT MATCH', 'WEAVE DRILLS: BREATH REFILLS 8% FASTER'], effect: { morale: -0.04, refill: 1.08, tactic: 'WEAVE' } },
    ],
  },
  draw: {
    q: (c) => `${c.score} TODAY. A FAIR RESULT?`,
    answers: [
      { label: 'WE DESERVED ALL THREE', lines: ['MORALE +8 NEXT MATCH', 'EXTRA TRAINING: BREATH REFILLS 8% SLOWER'], effect: { morale: 0.08, refill: 0.92 } },
      { label: 'A FAIR POINT', lines: ['MORALE +3 NEXT MATCH', 'REST WEEK: BREATH REFILLS 4% FASTER'], effect: { morale: 0.03, refill: 1.04 } },
    ],
  },
  loom: {
    q: (c) => `A ${c.longest}-STITCH THREAD TODAY. WILL YOU KEEP WEAVING?`,
    answers: [
      { label: 'THE THREAD IS EVERYTHING', lines: ['MORALE +6 NEXT MATCH', 'YOUR SIDE PLAYS WEAVE'], effect: { morale: 0.06, tactic: 'WEAVE' } },
      { label: 'WE CAN GO DIRECT TOO', lines: ['YOUR SIDE PLAYS DIRECT', 'NEXT OPPONENT SITS IN A LOW BLOCK'], effect: { tactic: 'DIRECT', oppTactic: 'LOW BLOCK' } },
    ],
  },
  win: {
    q: (c) => `${c.score} AND ${c.stitches} STITCHES. IS THIS A TITLE SIDE?`,
    answers: [
      { label: 'WE CAN WIN THE LEAGUE', lines: ['MORALE +12 NEXT MATCH', 'NEXT OPPONENT PRESSES HIGH'], effect: { morale: 0.12, oppTactic: 'HIGH PRESS' } },
      { label: 'ONE GAME AT A TIME', lines: ['MORALE +5 NEXT MATCH', 'NO EXTRA ATTENTION'], effect: { morale: 0.05 } },
    ],
  },
};

/** Picks the question for the user's side (side 0) of a finished match. */
export function pressQuestion(state) {
  const [u, o] = state.teams;
  const led = state.ledger[0];
  const red = (state.events ?? []).find((e) => e.kind === 'card' && e.colour === 'red' && e.side === 0);
  const ctx = { score: `${u.score}-${o.score}`, stitches: led.stitches, longest: led.longest, redName: red ? red.name : '' };
  const key = red ? 'red' : u.score < o.score ? 'loss' : u.score === o.score ? 'draw' : led.longest >= 5 ? 'loom' : 'win';
  const q = QUESTIONS[key];
  return { key, question: q.q(ctx), answers: q.answers, chosen: -1 };
}

/** Files the chosen answer on the season: kept for the next match; a fine may cost a point now. */
export function answerPress(season, press, choice, rng) {
  const a = press.answers[choice];
  if (!a) return null;
  press.chosen = choice;
  const effect = { ...a.effect, note: a.label };
  if (effect.fineChance && rng.next() < effect.fineChance) {
    const row = season.table.find((r) => r.id === season.user);
    if (row) {
      row.pts -= 1;
      row.fined = (row.fined ?? 0) + 1;
    }
    press.fined = true;
  }
  season.pressEffect = effect;
  return effect;
}

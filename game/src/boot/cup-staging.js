// A screenshot state for the cup: a draw is made and the user's ties are really played, computer
// against computer, and filed the way finishCupTie files them, until a draw is found that the user's
// club wins. The trophy screen then shows that final.
import { createMatchState } from '../match/match-state.js';
import { lineUpForKickoff } from '../pitch/restart-rules.js';
import { clubById } from '../teams/clubs.js';
import { stadiumById, weatherById } from '../stadiums/stadium-list.js';
import { drawCup, userOpponent, advanceCup, ROUND_NAMES } from '../cup/cup-draw.js';
import { playToFullTime } from './staging-helpers.js';

function playTie(cup, seed) {
  const opp = userOpponent(cup);
  const m = createMatchState({ home: clubById(cup.user), away: clubById(opp), stadium: stadiumById('kiln'), weather: weatherById('evening'), seed, halfRealSeconds: 150, humanSide: -1, cupRound: ROUND_NAMES[cup.round] });
  lineUpForKickoff(m, 0);
  playToFullTime(m);
  const [u, o] = m.teams;
  if (cup.round === ROUND_NAMES.length - 1) {
    cup.final = { home: u.club.short, away: o.club.short, score: `${u.score}-${o.score}`, onThread: u.score === o.score, scorers: m.goals.filter((g) => g.side === 0).map((g) => `${g.scorer} ${g.minute}'`), longest: m.ledger[0].longest };
  }
  advanceCup(cup, u.score, o.score, m.ledger[0].longest, m.ledger[1].longest);
}

/** Plays cups from `seed` on until the user wins one (at most six tries); returns that cup. */
export function stageCupWin(user, seed) {
  let cup = null;
  for (let k = 0; k < 6; k++) {
    cup = drawCup(user, seed + k * 97);
    while (!cup.out && !cup.champion) playTie(cup, seed * 11 + k * 31 + cup.round);
    if (cup.champion === user) return cup;
  }
  return cup;
}

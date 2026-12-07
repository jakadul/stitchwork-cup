// The cup: draw eight clubs, show the bracket, play the user's ties, and settle each round when the
// user's tie ends (a level tie goes to the longer thread).
import { drawCup, userOpponent, advanceCup, ROUND_NAMES } from '../cup/cup-draw.js';
import { drawCupBracket } from '../screens/cup-bracket-screen.js';
import { unlockAudio } from '../audio/match-sounds.js';
import { CLUBS, clubById } from '../teams/clubs.js';
import { kickOff } from './match-flow.js';

export function openCup(app) {
  unlockAudio();
  app.cup = drawCup(CLUBS[app.menu.home].id, (Date.now() % 9973) + 1);
  app.screen = 'cup';
}

export function startCupTie(app) {
  const opp = userOpponent(app.cup);
  kickOff(app, ROUND_NAMES[app.cup.round], clubById(app.cup.user), clubById(opp));
}

export function finishCupTie(app, m) {
  advanceCup(app.cup, m.teams[0].score, m.teams[1].score, m.ledger[0].longest, m.ledger[1].longest);
  app.screen = 'cup';
}

export function cupFrame(app, draw, actions, clicks) {
  if (draw) drawCupBracket(app.ctx, app.cup);
  if (actions.includes('pause')) app.screen = 'title';
  else if ((actions.includes('confirm') || clicks.length) && !app.cup.out && !app.cup.champion) startCupTie(app);
}

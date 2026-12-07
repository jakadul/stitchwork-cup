// The Thread League: open (or resume) a season, play the user's fixture each round, then file the
// result, simulate the rest of the round, save, and face the press.
import { startSeason, userFixture, playRound } from '../season/league-season.js';
import { saveSeason, loadSeason, clearSeason } from '../season/season-save.js';
import { drawLeague } from '../screens/league-screen.js';
import { drawPressConference, answerAreas } from '../screens/press-conference-screen.js';
import { fileLeagueMatch, givePressAnswer } from './league-matchday.js';
import { drawSquad } from '../screens/squad-screen.js';
import { drawSeasonReview } from '../screens/season-review-screen.js';
import { unlockAudio } from '../audio/match-sounds.js';
import { CLUBS, clubById } from '../teams/clubs.js';
import { kickOff } from './match-flow.js';

export function openLeague(app) {
  unlockAudio();
  const user = CLUBS[app.menu.home].id;
  const saved = loadSeason();
  app.season = saved && saved.user === user && !saved.done ? saved : startSeason(user, (Date.now() % 9973) + 1);
  saveSeason(app.season);
  app.screen = 'league';
}

export function startLeagueMatch(app) {
  const fx = userFixture(app.season);
  if (!fx) return;
  const opp = fx.userHome ? fx.away : fx.home;
  kickOff(app, `THREAD LEAGUE · ROUND ${app.season.round + 1}`, clubById(app.season.user), clubById(opp), fx);
}

export function finishLeagueMatch(app, m) {
  const fx = m.league;
  const [u, o] = m.teams;
  const [lu, lo] = m.ledger;
  app.press = fileLeagueMatch(app.season, m);
  if (fx.userHome) playRound(app.season, u.score, o.score, [lu.longest, lo.longest], [lu.stitches, lo.stitches]);
  else playRound(app.season, o.score, u.score, [lo.longest, lu.longest], [lo.stitches, lu.stitches]);
  saveSeason(app.season);
  if (app.season.done) clearSeason();
  app.screen = 'press';
}

/** The squad list: any key back to the table. */
export function squadFrame(app, draw, actions, clicks) {
  if (draw) drawSquad(app.ctx, app.season);
  if (actions.includes('confirm') || actions.includes('pause') || clicks.length) app.screen = 'league';
}

/** The press room after a league match: 1 / 2 or a click answers, then ENTER goes back to the table. */
export function pressFrame(app, draw, actions, clicks) {
  const press = app.press;
  const h = app.input.held;
  if (press.chosen < 0) {
    let choice = -1;
    if (h.has('Digit1')) choice = 0;
    if (h.has('Digit2')) choice = 1;
    for (const c of clicks) for (const a of answerAreas()) if (c.x >= a.x && c.x <= a.x + a.w && c.y >= a.y && c.y <= a.y + a.h) choice = a.i;
    if (choice >= 0) {
      givePressAnswer(app.season, press, choice);
      if (!app.season.done) saveSeason(app.season);
    }
  } else if (actions.includes('confirm') || actions.includes('pause')) app.screen = 'league';
  if (draw) drawPressConference(app.ctx, press, clubById(app.season.user).name);
}

export function leagueFrame(app, draw, actions, clicks) {
  const h = app.input.held;
  if (h.has('KeyS')) {
    h.delete('KeyS');
    app.screen = 'squad';
    return;
  }
  if (app.season.done) {
    if (draw) drawSeasonReview(app.ctx, app.season);
    if (actions.includes('pause')) app.screen = 'title';
    return;
  }
  if (draw) drawLeague(app.ctx, app.season);
  if (actions.includes('pause')) app.screen = 'title';
  else if ((actions.includes('confirm') || clicks.length) && !app.season.done) startLeagueMatch(app);
}

// The Thread League: open (or resume) a season, play the user's fixture each round, then file the
// result, simulate the rest of the round and save.
import { startSeason, userFixture, playRound } from '../season/league-season.js';
import { saveSeason, loadSeason, clearSeason } from '../season/season-save.js';
import { drawLeague } from '../screens/league-screen.js';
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
  if (fx.userHome) playRound(app.season, u.score, o.score, [lu.longest, lo.longest], [lu.stitches, lo.stitches]);
  else playRound(app.season, o.score, u.score, [lo.longest, lu.longest], [lo.stitches, lu.stitches]);
  saveSeason(app.season);
  if (app.season.done) clearSeason();
  app.screen = 'league';
}

export function leagueFrame(app, draw, actions, clicks) {
  if (draw) drawLeague(app.ctx, app.season);
  if (actions.includes('pause')) app.screen = 'title';
  else if ((actions.includes('confirm') || clicks.length) && !app.season.done) startLeagueMatch(app);
}

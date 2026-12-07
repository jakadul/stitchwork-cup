// Match day in the league: before kick-off the suspended and injured sit out (the bench comes on in
// their place), form nudges the user's players and last week's press answer takes effect; after the
// whistle the cards, knocks, goals, ratings and the match log are filed on the season and the press
// room opens.
import { applyAvailability, serveRound, fileAvailability } from '../season/squad-availability.js';
import { applyForm, fileForm } from '../season/player-form.js';
import { fileMatchScorers } from '../season/golden-boot.js';
import { pressQuestion, answerPress } from '../season/press-questions.js';
import { pickCaptain } from '../teams/captain-armband.js';
import { makeRandom } from '../core/seeded-random.js';
import { fileSeasonStats } from '../season/player-season-stats.js';
import { logLeagueMatch, logFine } from '../season/season-review.js';

/** Applies the season to a freshly built league match (the user is side 0). */
export function prepareLeagueMatch(m, season) {
  const [user, opp] = m.teams;
  m.sittingOut = [applyAvailability(user, season), applyAvailability(opp, season)];
  m.players = [...user.players, ...opp.players];
  pickCaptain(user);
  pickCaptain(opp);
  applyForm(user, season);
  const fx = season.pressEffect;
  if (fx) {
    user.morale = Math.max(0.1, Math.min(1, 0.55 + (fx.morale ?? 0)));
    user.refillBoost = fx.refill ?? 1;
    if (fx.tactic) user.tactic = fx.tactic;
    if (fx.oppTactic) opp.tactic = fx.oppTactic;
    m.pressNote = fx.note;
    season.pressEffect = null;
  }
}

/** Files a finished league match on the season and returns the press question. */
export function fileLeagueMatch(season, m) {
  const rng = makeRandom(season.seed * 13 + season.round * 7 + 1);
  serveRound(season);
  fileAvailability(season, m, rng);
  fileMatchScorers(season, m);
  fileForm(season, m, 0);
  fileSeasonStats(season, m);
  logLeagueMatch(season, m);
  return pressQuestion(m);
}

/** Answers the press question with choice 0 or 1. */
export function givePressAnswer(season, press, choice) {
  const rng = makeRandom(season.seed * 29 + season.round * 11 + choice);
  const effect = answerPress(season, press, choice, rng);
  if (press.fined) logFine(season);
  return effect;
}

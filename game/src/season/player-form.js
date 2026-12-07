// Form: the user's players carry their last three match ratings. Two good games in a row and a player
// plays a touch above his rating; two poor ones and he plays a touch below. Arrows on the league screen
// show who is hot.
import { rateSide } from '../stats/player-ratings.js';

export const FORM_GAMES = 3;

/** Files the ratings of the user's side after a league match. */
export function fileForm(season, state, side) {
  season.form = season.form ?? {};
  for (const { p, rating } of rateSide(state, side)) {
    if (!p.key) continue;
    const row = season.form[p.key] ?? { name: p.name, list: [] };
    row.list.push(+rating.toFixed(1));
    while (row.list.length > FORM_GAMES) row.list.shift();
    season.form[p.key] = row;
  }
}

/** Average of the last ratings, or null with no games yet. */
export function formAverage(season, key) {
  const list = season && season.form && season.form[key] ? season.form[key].list : null;
  return list && list.length ? list.reduce((a, b) => a + b, 0) / list.length : null;
}

/** ▲ hot, ▼ cold, or '' for steady/unknown. */
export function formArrow(season, key) {
  const avg = formAverage(season, key);
  if (avg === null) return '';
  return avg >= 7.2 ? '▲' : avg <= 5.8 ? '▼' : '';
}

/** Nudges every skill of the side's players by their form: +4% hot, -4% cold. */
export function applyForm(team, season) {
  for (const p of team.players) {
    const arrow = formArrow(season, p.key);
    const f = arrow === '▲' ? 1.04 : arrow === '▼' ? 0.96 : 1;
    if (f === 1) continue;
    p.form = arrow;
    for (const k of Object.keys(p.skill)) p.skill[k] = Math.min(1, p.skill[k] * f);
  }
}

/** The hottest player of the user's club, for the league screen. */
export function inFormPlayer(season) {
  let best = null;
  for (const [key, row] of Object.entries(season.form ?? {})) {
    if (!key.startsWith(`${season.user}#`) || !row.list.length) continue;
    const avg = row.list.reduce((a, b) => a + b, 0) / row.list.length;
    if (!best || avg > best.avg) best = { key, name: row.name, avg, arrow: formArrow(season, key) };
  }
  return best;
}

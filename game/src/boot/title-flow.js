// The title screen: a computer match plays behind it in one wide shot of the ground, and the menu
// takes arrows, Enter, C (cup), L (league), H (how to play), B (badge cabinet), S (shootout),
// D (drills), X (scenarios) and clicks.
import { stepMatch } from '../match/match-step.js';
import { followBall } from '../view/broadcast-camera.js';
import { renderMatch } from '../view/render-frame.js';
import { drawTitle, titleHitAreas, changeRow, TITLE_ROWS } from '../screens/title-screen.js';
import { newMatch } from './match-factory.js';
import { kickOff } from './match-flow.js';
import { openCup } from './cup-flow.js';
import { openLeague } from './league-flow.js';
import { openShootout } from './shootout-flow.js';
import { openScenario } from './scenario-flow.js';

export const TITLE_FOCAL = 720;

function handleTitle(app, actions, clicks) {
  if (actions.includes('confirm')) return kickOff(app);
  const h = app.input.held;
  const once = (code) => h.has(code) && (h.delete(code), true);
  if (once('KeyL')) return openLeague(app);
  if (once('KeyH')) return void (app.screen = 'howto');
  if (once('KeyB')) return void (app.screen = 'badges');
  if (once('KeyC')) return openCup(app);
  if (once('KeyS')) return openShootout(app);
  if (once('KeyD')) return kickOff(app, null, null, null, null, true);
  if (once('KeyX')) return openScenario(app);
  for (const key of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']) {
    if (!once(key)) continue;
    if (key === 'ArrowUp') app.menu.row = (app.menu.row + TITLE_ROWS - 1) % TITLE_ROWS;
    if (key === 'ArrowDown') app.menu.row = (app.menu.row + 1) % TITLE_ROWS;
    if (key === 'ArrowLeft') changeRow(app.menu, app.menu.row, -1);
    if (key === 'ArrowRight') changeRow(app.menu, app.menu.row, 1);
  }
  for (const c of clicks) {
    for (const area of titleHitAreas()) {
      if (c.x < area.x || c.x > area.x + area.w || c.y < area.y || c.y > area.y + area.h) continue;
      if (area.act === 'kickoff') return kickOff(app);
      if (area.act === 'league') return openLeague(app);
      if (area.act === 'cup') return openCup(app);
      if (area.act === 'howto') return void (app.screen = 'howto');
      if (area.act === 'badges') return void (app.screen = 'badges');
      if (area.act === 'shootout') return openShootout(app);
      if (area.act === 'drills') return kickOff(app, null, null, null, null, true);
      if (area.act === 'scenarios') return openScenario(app);
      app.menu.row = area.row;
      changeRow(app.menu, area.row, area.act === 'prev' ? -1 : 1);
    }
  }
}

export function titleFrame(app, dt, draw, actions, clicks) {
  handleTitle(app, actions, clicks);
  stepMatch(app.attract, dt, app.input, []);
  followBall(app.cam, app.attract.ball, dt);
  // The title holds the whole ground in one wide shot: both goals, both ends, the full stand.
  app.cam.x = 52.5;
  app.cam.focal = TITLE_FOCAL;
  if (draw) renderMatch(app.ctx, app.cam, app.attract, { hud: false, showAim: false });
  if (draw) drawTitle(app.ctx, app.menu, app.t);
  if (app.attract.phase === 'halftime' || app.attract.phase === 'fulltime') app.attract = newMatch(app, { attract: true });
}

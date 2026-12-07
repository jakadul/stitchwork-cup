// STITCHWORK CUP — every pass loads the shot.
// The rule's modules load first: the pass thread, what its stitches buy a shot, how possession stitches
// or snaps it, how a held ball frays it; then pressing and breath; then the ball, the match and the view.
import '../thread/pass-thread-loom.js';
import '../thread/stitch-shot-charge.js';
import '../thread/possession-stitcher.js';
import '../thread/fray-on-hold.js';
import '../thread/thread-ledger.js';
import '../press/press-tackle.js';
import '../press/press-trap-picker.js';
import '../press/pass-lane-shadow.js';
import '../breath/breath-bank.js';
import { stepMatch, startSecondHalf } from '../match/match-step.js';
import { createMatchState } from '../match/match-state.js';
import { replayBall } from '../replay/goal-replay.js';
import { turnTab } from '../screens/match-report-tabs.js';
import { lineUpForKickoff } from '../pitch/restart-rules.js';
import { createCamera, followBall, unproject, project } from '../view/broadcast-camera.js';
import { renderMatch } from '../view/render-frame.js';
import { createInput, takeActions, takeClicks } from '../control/keyboard-mouse.js';
import { createTitleMenu, drawTitle, titleHitAreas, changeRow, HALF_LENGTHS, TITLE_ROWS } from '../screens/title-screen.js';
import { drawHalfTime } from '../screens/half-time-screen.js';
import { drawFullTime } from '../screens/full-time-screen.js';
import { drawCupBracket } from '../screens/cup-bracket-screen.js';
import { drawPause } from '../screens/pause-screen.js';
import { drawCup, userOpponent, advanceCup, ROUND_NAMES } from '../cup/cup-draw.js';
import { CLUBS, clubById } from '../teams/clubs.js';
import { STADIUMS, WEATHERS } from '../stadiums/stadium-list.js';
import { unlockAudio, flushSounds, toggleMute } from '../audio/match-sounds.js';
import { stageShot } from './shot-staging.js';
import { startSeason, userFixture, playRound } from '../season/league-season.js';
import { saveSeason, loadSeason, clearSeason } from '../season/season-save.js';
import { drawLeague } from '../screens/league-screen.js';
import { drawHowToPlay } from '../screens/how-to-play-screen.js';
import { recordMatch } from '../records/club-records.js';
import { nextTactic } from '../ai/team-tactics.js';

const STEP = 1 / 60;
export const TITLE_FOCAL = 720;

/** Which camera the match wants: the wide line-up before the first whistle, close on a goal, else the broadcast shot. */
function cameraShotFor(m) {
  if (m.replay && !m.replay.done) return 'close';
  if (m.phase === 'goal') return 'close';
  if (m.phase === 'kickoff' && m.half === 1 && m.goals.length === 0) return 'intro';
  return 'wide';
}

export function startApp(canvas) {
  const ctx = canvas.getContext('2d');
  const input = createInput(canvas);
  const app = { screen: 'title', menu: createTitleMenu(), match: null, cam: createCamera(), cup: null, attract: null, t: 0 };
  app.attract = newMatch(app, { attract: true });
  window.__stitchwork = app; // read by tools/playtest.py to check the match from outside
  app.screenOf = (x, y) => project(app.cam, x, y, 0);

  function newMatch(a, { attract = false, cupRound = null, home = null, away = null } = {}) {
    const m = a.menu;
    const state = createMatchState({
      home: home ?? CLUBS[m.home],
      away: away ?? CLUBS[m.away],
      stadium: STADIUMS[m.ground],
      weather: WEATHERS[m.weather],
      seed: (Date.now() % 100000) + 1,
      halfRealSeconds: HALF_LENGTHS[m.length] * 60,
      humanSide: attract ? -1 : 0,
      cupRound,
      level: m.level ?? 1,
    });
    lineUpForKickoff(state, 0);
    return state;
  }

  function kickOff(cupRound = null, home = null, away = null, league = null) {
    unlockAudio();
    app.match = newMatch(app, { cupRound, home, away });
    app.match.league = league;
    app.screen = 'match';
  }

  function openLeague() {
    unlockAudio();
    const saved = loadSeason();
    app.season = saved && saved.user === CLUBS[app.menu.home].id && !saved.done ? saved : startSeason(CLUBS[app.menu.home].id, (Date.now() % 9973) + 1);
    saveSeason(app.season);
    app.screen = 'league';
  }

  function startLeagueMatch() {
    const fx = userFixture(app.season);
    if (!fx) return;
    const opp = fx.userHome ? fx.away : fx.home;
    kickOff(`THREAD LEAGUE · ROUND ${app.season.round + 1}`, clubById(app.season.user), clubById(opp), fx);
  }

  function finishLeagueMatch(m) {
    const fx = m.league;
    const [u, o] = [m.teams[0], m.teams[1]];
    const lu = m.ledger[0];
    const lo = m.ledger[1];
    if (fx.userHome) playRound(app.season, u.score, o.score, [lu.longest, lo.longest], [lu.stitches, lo.stitches]);
    else playRound(app.season, o.score, u.score, [lo.longest, lu.longest], [lo.stitches, lu.stitches]);
    saveSeason(app.season);
    if (app.season.done) clearSeason();
    app.screen = 'league';
  }

  function startCupTie() {
    const opp = userOpponent(app.cup);
    kickOff(ROUND_NAMES[app.cup.round], clubById(app.cup.user), clubById(opp));
  }

  function handleTitle(actions, clicks) {
    for (const a of actions) {
      if (a === 'confirm') return kickOff();
    }
    const h = input.held;
    if (h.has('KeyL')) {
      h.delete('KeyL');
      return openLeague();
    }
    if (h.has('KeyH')) {
      h.delete('KeyH');
      app.screen = 'howto';
      return;
    }
    if (h.has('KeyC')) {
      h.delete('KeyC');
      app.cup = drawCup(CLUBS[app.menu.home].id, (Date.now() % 9973) + 1);
      app.screen = 'cup';
      return;
    }
    for (const key of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']) {
      if (!h.has(key)) continue;
      h.delete(key);
      if (key === 'ArrowUp') app.menu.row = (app.menu.row + TITLE_ROWS - 1) % TITLE_ROWS;
      if (key === 'ArrowDown') app.menu.row = (app.menu.row + 1) % TITLE_ROWS;
      if (key === 'ArrowLeft') changeRow(app.menu, app.menu.row, -1);
      if (key === 'ArrowRight') changeRow(app.menu, app.menu.row, 1);
    }
    for (const c of clicks) {
      for (const area of titleHitAreas()) {
        if (c.x < area.x || c.x > area.x + area.w || c.y < area.y || c.y > area.y + area.h) continue;
        if (area.act === 'kickoff') return kickOff();
        if (area.act === 'league') return openLeague();
        if (area.act === 'howto') {
          app.screen = 'howto';
          return;
        }
        if (area.act === 'cup') {
          unlockAudio();
          app.cup = drawCup(CLUBS[app.menu.home].id, (Date.now() % 9973) + 1);
          app.screen = 'cup';
          return;
        }
        app.menu.row = area.row;
        changeRow(app.menu, area.row, area.act === 'prev' ? -1 : 1);
      }
    }
  }

  function frame(dt, draw) {
    app.t += dt;
    const actions = takeActions(input);
    const clicks = takeClicks(input);
    if (actions.includes('mute')) toggleMute();
    if (app.screen === 'title') {
      handleTitle(actions, clicks);
      stepMatch(app.attract, dt, input, []);
      followBall(app.cam, app.attract.ball, dt);
      // The title holds the whole ground in one wide shot: both goals, both ends, the full stand.
      app.cam.x = 52.5;
      app.cam.focal = TITLE_FOCAL;
      if (draw) renderMatch(ctx, app.cam, app.attract, { hud: false, showAim: false });
      if (draw) drawTitle(ctx, app.menu, app.t);
      if (app.attract.phase === 'halftime' || app.attract.phase === 'fulltime') app.attract = newMatch(app, { attract: true });
      return;
    }
    if (app.screen === 'howto') {
      if (draw) drawHowToPlay(ctx);
      if (actions.includes('pause') || actions.includes('confirm') || clicks.length) app.screen = 'title';
      return;
    }
    if (app.screen === 'league') {
      if (draw) drawLeague(ctx, app.season);
      if (actions.includes('pause')) app.screen = 'title';
      else if ((actions.includes('confirm') || clicks.length) && !app.season.done) startLeagueMatch();
      return;
    }
    if (app.screen === 'cup') {
      if (draw) drawCupBracket(ctx, app.cup);
      if (actions.includes('pause')) app.screen = 'title';
      else if ((actions.includes('confirm') || clicks.length) && !app.cup.out && !app.cup.champion) startCupTie();
      return;
    }
    const m = app.match;
    if (actions.includes('pause') && (m.phase !== 'fulltime')) m.paused = !m.paused;
    if (m.paused) {
      if (input.held.has('KeyT')) {
        input.held.delete('KeyT');
        nextTactic(m.teams[0]);
      }
      if (draw) renderMatch(ctx, app.cam, m);
      if (draw) drawPause(ctx, m);
      if (actions.includes('confirm')) app.screen = 'title';
      return;
    }
    m.aim = unproject(app.cam, input.mouse.x, input.mouse.y);
    stepMatch(m, dt, input, actions);
    followBall(app.cam, replayBall(m) ?? m.ball, dt, cameraShotFor(m));
    flushSounds(m);
    if (draw) renderMatch(ctx, app.cam, m);
    if (m.phase === 'halftime') {
      if (draw) drawHalfTime(ctx, m);
      if (actions.includes('confirm') || clicks.length) startSecondHalf(m);
    } else if (m.phase === 'fulltime') {
      if (!m.recorded) m.broken = recordMatch(m, 0);
      m.recorded = true;
      const inCup = Boolean(m.cupRound) && !m.league;
      const h = input.held;
      for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) {
        if (!h.has(key)) continue;
        h.delete(key);
        if (key === 'ArrowLeft' || key === 'ArrowRight') m.reportTab = turnTab(m.reportTab ?? 0, key === 'ArrowLeft' ? -1 : 1);
        else m.loomSide = 1 - (m.loomSide ?? Math.max(0, m.humanSide));
      }
      if (clicks.length) m.reportTab = turnTab(m.reportTab ?? 0, 0, clicks);
      if (draw) drawFullTime(ctx, m, inCup ? 'ENTER · BACK TO THE CUP BRACKET' : m.league ? 'ENTER · BACK TO THE LEAGUE TABLE' : null);
      if (actions.includes('confirm')) {
        if (m.league) finishLeagueMatch(m);
        else if (inCup) {
          advanceCup(app.cup, m.teams[0].score, m.teams[1].score, m.ledger[0].longest, m.ledger[1].longest);
          app.screen = 'cup';
        } else kickOff();
      } else if (actions.includes('pause')) app.screen = 'title';
    }
  }

  const staged = stageShot(new URLSearchParams(location.search), ctx);
  if (staged) return;
  let last = performance.now();
  let acc = 0;
  function loop(now) {
    acc += Math.min(0.1, (now - last) / 1000);
    last = now;
    const steps = Math.floor(acc / STEP);
    for (let i = 0; i < steps; i++) frame(STEP, i === steps - 1);
    acc -= steps * STEP;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

startApp(document.getElementById('pitch-canvas'));

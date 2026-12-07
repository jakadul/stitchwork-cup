// Playing a match: kick off, step it with the player's input, follow the ball (or the replay), and
// handle pause (T changes instructions), half time and the full-time report with its three pages.
import { stepMatch, startSecondHalf } from '../match/match-step.js';
import { replayBall } from '../replay/goal-replay.js';
import { followBall, unproject } from '../view/broadcast-camera.js';
import { renderMatch } from '../view/render-frame.js';
import { drawHalfTime, talkAreas } from '../screens/half-time-screen.js';
import { drawFullTime } from '../screens/full-time-screen.js';
import { drawPause } from '../screens/pause-screen.js';
import { turnTab } from '../screens/match-report-tabs.js';
import { unlockAudio, flushSounds } from '../audio/match-sounds.js';
import { recordMatch } from '../records/club-records.js';
import { awardBadges } from '../records/stitch-badges.js';
import { nextTactic } from '../ai/team-tactics.js';
import { newMatch, cameraShotFor } from './match-factory.js';
import { finishCupTie } from './cup-flow.js';
import { finishLeagueMatch } from './league-flow.js';
import { prepareLeagueMatch } from './league-matchday.js';

export function kickOff(app, cupRound = null, home = null, away = null, league = null) {
  unlockAudio();
  app.match = newMatch(app, { cupRound, home, away });
  app.match.league = league;
  if (league && app.season) prepareLeagueMatch(app.match, app.season);
  app.screen = 'match';
}

function pausedFrame(app, m, draw, actions) {
  const h = app.input.held;
  if (h.has('KeyT')) {
    h.delete('KeyT');
    nextTactic(m.teams[0]);
  }
  if (draw) renderMatch(app.ctx, app.cam, m);
  if (draw) drawPause(app.ctx, m);
  if (actions.includes('confirm')) app.screen = 'title';
}

function fullTimeFrame(app, m, draw, actions, clicks) {
  if (!m.recorded) {
    m.broken = recordMatch(m, 0);
    m.newBadges = awardBadges(m, 0);
  }
  m.recorded = true;
  const inCup = Boolean(m.cupRound) && !m.league;
  const h = app.input.held;
  for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) {
    if (!h.has(key)) continue;
    h.delete(key);
    if (key === 'ArrowLeft' || key === 'ArrowRight') m.reportTab = turnTab(m.reportTab ?? 0, key === 'ArrowLeft' ? -1 : 1);
    else m.loomSide = 1 - (m.loomSide ?? Math.max(0, m.humanSide));
  }
  if (clicks.length) m.reportTab = turnTab(m.reportTab ?? 0, 0, clicks);
  if (draw) drawFullTime(app.ctx, m, inCup ? 'ENTER · BACK TO THE CUP BRACKET' : m.league ? 'ENTER · BACK TO THE LEAGUE TABLE' : null);
  if (actions.includes('confirm')) {
    if (m.league) finishLeagueMatch(app, m);
    else if (inCup) finishCupTie(app, m);
    else kickOff(app);
  } else if (actions.includes('pause')) app.screen = 'title';
}

export function matchFrame(app, dt, draw, actions, clicks) {
  const m = app.match;
  if (actions.includes('pause') && m.phase !== 'fulltime') m.paused = !m.paused;
  if (m.paused) return pausedFrame(app, m, draw, actions);
  m.aim = unproject(app.cam, app.input.mouse.x, app.input.mouse.y);
  stepMatch(m, dt, app.input, actions);
  followBall(app.cam, replayBall(m) ?? m.ball, dt, cameraShotFor(m));
  flushSounds(m);
  if (draw) renderMatch(app.ctx, app.cam, m);
  if (m.phase === 'halftime') {
    const h = app.input.held;
    if (h.has('Digit1')) m.talkChoice = 0;
    if (h.has('Digit2')) m.talkChoice = 1;
    let onCard = false;
    for (const c of clicks) for (const a of talkAreas()) if (c.x >= a.x && c.x <= a.x + a.w && c.y >= a.y && c.y <= a.y + a.h) {
      m.talkChoice = a.i;
      onCard = true;
    }
    if (draw) drawHalfTime(app.ctx, m);
    if (actions.includes('confirm') || (clicks.length && !onCard)) {
      startSecondHalf(m);
    }
  } else if (m.phase === 'fulltime') fullTimeFrame(app, m, draw, actions, clicks);
}

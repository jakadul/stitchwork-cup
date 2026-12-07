// Screenshot states for the maker's screenshots (?shot=cover|title|goal|fulltime&seed=N): a real match is
// simulated with the game's own code, computer against computer, until the moment the shot needs, then
// drawn once by the game's renderer. window.__shotReady tells the screenshot tool the frame is done.
import { createMatchState } from '../match/match-state.js';
import { stepMatch, startSecondHalf } from '../match/match-step.js';
import { lineUpForKickoff } from '../pitch/restart-rules.js';
import { createCamera, unproject, project, followBall } from '../view/broadcast-camera.js';
import { renderMatch } from '../view/render-frame.js';
import { drawTitle, createTitleMenu } from '../screens/title-screen.js';
import { drawFullTime } from '../screens/full-time-screen.js';
import { drawHalfTime } from '../screens/half-time-screen.js';
import { clubById } from '../teams/clubs.js';
import { stadiumById, weatherById } from '../stadiums/stadium-list.js';
import { distanceToGoal } from '../pitch/pitch-geometry.js';
import { stageSeason } from './season-staging.js';
import { drawPressConference } from '../screens/press-conference-screen.js';
import { drawBadgeCabinet } from '../screens/badge-cabinet-screen.js';
import { drawSquad } from '../screens/squad-screen.js';
import { drawSeasonReview } from '../screens/season-review-screen.js';
import { badgesEarned } from '../records/stitch-badges.js';
import { drawLeague } from '../screens/league-screen.js';
import { drawHowToPlay } from '../screens/how-to-play-screen.js';
import { drawPause } from '../screens/pause-screen.js';

const STEP = 1 / 60;

function freshMatch(seed, weather = 'clear', ground = 'loom') {
  const state = createMatchState({ home: clubById('kel'), away: clubById('gul'), stadium: stadiumById(ground), weather: weatherById(weather), seed, halfRealSeconds: 150, humanSide: -1 });
  lineUpForKickoff(state, 0);
  return state;
}

function runUntil(state, cam, test, maxSeconds) {
  for (let i = 0; i < maxSeconds * 60; i++) {
    stepMatch(state, STEP, null, []);
    cam.x += (Math.max(31, Math.min(74, state.ball.x)) - cam.x) * 0.05;
    if (test(state)) return true;
    if (state.phase === 'halftime') startSecondHalf(state);
  }
  return false;
}

function settleCamera(cam, x) {
  cam.x = Math.max(31, Math.min(74, x));
}

export function stageShot(params, ctx) {
  const shot = params.get('shot');
  if (!shot) return false;
  const seed = Number(params.get('seed') ?? 1);
  const cam = createCamera();
  if (shot === 'league') {
    const { season } = stageSeason('kel', seed, 4);
    drawLeague(ctx, season);
  } else if (shot === 'badges') {
    const have = {};
    stageSeason('kel', seed, 6, (m) => {
      for (const b of badgesEarned(m, 0)) have[b.id] = have[b.id] ?? { club: m.teams[0].club.short };
    });
    drawBadgeCabinet(ctx, have);
  } else if (shot === 'squad') {
    const { season } = stageSeason('kel', seed, 4);
    drawSquad(ctx, season);
  } else if (shot === 'review') {
    const { season } = stageSeason('kel', seed, 7);
    drawSeasonReview(ctx, season);
  } else if (shot === 'press') {
    const { season, press } = stageSeason('kel', seed, 2);
    drawPressConference(ctx, press, clubById(season.user).name);
  } else if (shot === 'halftime') {
    const state = freshMatch(seed, 'clear', 'loom');
    runUntil(state, cam, (m) => m.phase === 'halftime', 400);
    state.humanSide = 0;
    state.talkChoice = 0;
    settleCamera(cam, state.ball.x);
    renderMatch(ctx, cam, state, { hud: false, showAim: false });
    drawHalfTime(ctx, state);
  } else if (shot === 'howto') {
    drawHowToPlay(ctx);
  } else if (shot === 'pause') {
    const state = freshMatch(seed, 'clear', 'loom');
    runUntil(state, cam, (s) => s.t > 30, 40);
    state.humanSide = 0;
    settleCamera(cam, state.ball.x);
    renderMatch(ctx, cam, state, { showAim: false });
    drawPause(ctx, state);
  } else if (shot === 'title') {
    const state = freshMatch(seed, 'evening', 'anvil');
    runUntil(state, cam, (s) => s.t > 9, 10);
    settleCamera(cam, 52.5);
    cam.focal = 720;
    renderMatch(ctx, cam, state, { hud: false, showAim: false });
    drawTitle(ctx, createTitleMenu(), 0);
  } else if (shot === 'lineup') {
    const state = freshMatch(seed, 'clear', 'loom');
    state.humanSide = 0;
    for (let i = 0; i < 70; i++) stepMatch(state, STEP, { held: new Set() }, []);
    state.selected = state.ball.owner;
    for (let i = 0; i < 240; i++) followBall(cam, state.ball, 1 / 30, 'intro');
    renderMatch(ctx, cam, state, { showAim: false });
  } else if (shot === 'cover' || shot === 'play') {
    const want = Number(params.get('stitches') ?? 4);
    let state = null;
    for (let k = 0; k < 40 && !state; k++) {
      const s = freshMatch(seed + k * 101);
      const ok = runUntil(s, cam, (m) => m.thread.side === 0 && m.thread.stitches >= want && m.ball.owner && m.ball.owner.side === 0 && distanceToGoal(m.ball.owner, 0, m.half) < 28, 240);
      if (ok) state = s;
    }
    if (!state) state = freshMatch(seed);
    state.humanSide = 0;
    state.selected = state.ball.owner;
    state.teams[0].score = 2;
    state.teams[1].score = 1;
    state.half = 2;
    state.clock = 33 * 60 + 14;
    state.crowd.roar = 0.9;
    state.crowd.wave = 0.5;
    settleCamera(cam, state.ball.x + 6);
    const goalX = state.ball.owner ? (state.ball.owner.x > 52 ? 105 : 0) : 105;
    state.aim = { x: goalX, y: 31.6 };
    state.ticker.unshift({ text: `${state.thread.stitches} STITCHES · SHOT LOADED`, side: 0, t: state.t, minute: 78 });
    renderMatch(ctx, cam, state);
  } else if (shot === 'goal') {
    let state = null;
    for (let k = 0; k < 60 && !state; k++) {
      const s = freshMatch(seed + k * 37, 'evening', 'kiln');
      const ok = runUntil(s, cam, (m) => m.phase === 'goal' && m.phaseTime > 0.5 && m.goals.length && m.goals[m.goals.length - 1].side === 0 && m.goals[m.goals.length - 1].stitches >= 2, 300);
      if (ok) state = s;
    }
    if (!state) state = freshMatch(seed);
    for (let i = 0; i < 240; i++) followBall(cam, state.ball, 1 / 30, 'close');
    renderMatch(ctx, cam, state, { showAim: false });
  } else if (shot === 'fulltime' || shot === 'stats' || shot === 'loom' || shot === 'ratings') {
    const state = freshMatch(seed, 'drizzle', 'saltyard');
    runUntil(state, cam, (m) => m.phase === 'fulltime', 400);
    state.humanSide = 0;
    state.reportTab = shot === 'stats' ? 1 : shot === 'loom' ? 2 : shot === 'ratings' ? 3 : 0;
    settleCamera(cam, state.ball.x);
    renderMatch(ctx, cam, state, { hud: false, showAim: false });
    drawFullTime(ctx, state, null);
  }
  window.__shotReady = true;
  return true;
}

export { unproject, project };

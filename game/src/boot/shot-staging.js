// Screenshot states for the maker's screenshots (?shot=cover|halftime|goal|fulltime&seed=N): a real
// match is simulated with the game's own code until the moment the shot needs, then drawn once by
// the game's renderer. window.__shotReady tells the screenshot tool the frame is done.
import { stepMatch } from '../match/match-step.js';
import { createCamera, unproject, project, followBall } from '../view/broadcast-camera.js';
import { renderMatch } from '../view/render-frame.js';
import { drawTitle, createTitleMenu } from '../screens/title-screen.js';
import { drawFullTime } from '../screens/full-time-screen.js';
import { drawHalfTime } from '../screens/half-time-screen.js';
import { clubById } from '../teams/clubs.js';
import { distanceToGoal, attackGoalX, PITCH } from '../pitch/pitch-geometry.js';
import { stageSeason } from './season-staging.js';
import { drawPressConference } from '../screens/press-conference-screen.js';
import { drawBadgeCabinet } from '../screens/badge-cabinet-screen.js';
import { drawSquad } from '../screens/squad-screen.js';
import { drawTrophyLift } from '../screens/trophy-lift-screen.js';
import { stageCupWin } from './cup-staging.js';
import { drawSeasonReview } from '../screens/season-review-screen.js';
import { badgesEarned } from '../records/stitch-badges.js';
import { drawLeague } from '../screens/league-screen.js';
import { drawHowToPlay } from '../screens/how-to-play-screen.js';
import { drawPause } from '../screens/pause-screen.js';
import { drawTacticsOverlay } from '../tactics/tactics-overlay.js';
import { createShootout } from '../set-pieces/penalty-shootout.js';
import { drawShootout } from '../screens/shootout-screen.js';
import { drawCup, advanceCup } from '../cup/cup-draw.js';

import { STEP, freshMatch, runUntil, settleCamera } from './staging-helpers.js';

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
  } else if (shot === 'trophy') {
    drawTrophyLift(ctx, stageCupWin('kel', seed), 1.2);
  } else if (shot === 'press') {
    const { season, press } = stageSeason('kel', seed, 2);
    drawPressConference(ctx, press, clubById(season.user).name);
  } else if (shot === 'shootout') {
    const so = createShootout(clubById('kel'), clubById('gul'), seed);
    so.history = [['G', 'G', 'S', 'G'], ['G', 'S', 'G']];
    so.scores = [3, 2];
    drawShootout(ctx, so);
  } else if (shot === 'tactics') {
    const state = freshMatch(seed, 'drizzle', 'saltyard');
    runUntil(state, cam, (s) => s.t > 24, 35);
    state.humanSide = 0;
    state.cupRound = 'SEMI-FINAL';
    settleCamera(cam, state.ball.x);
    renderMatch(ctx, cam, state, { showAim: false });
    drawTacticsOverlay(ctx, state);
  } else if (shot === 'halftime') {
    let state = null;
    for (let k = 0; k < 20 && !state; k++) {
      const s = freshMatch(seed + k * 19, 'evening', 'saltyard');
      if (runUntil(s, cam, (m) => m.phase === 'halftime', 400) && s.teams[0].score + s.teams[1].score >= 1) state = s;
    }
    if (!state) {
      state = freshMatch(seed, 'evening', 'saltyard');
      runUntil(state, cam, (m) => m.phase === 'halftime', 400);
    }
    state.humanSide = 0;
    state.cupRound = 'SEMI-FINAL';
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
    const customFocal = Number(params.get('focal') ?? 0);
    let state = null;
    for (let k = 0; k < 56 && !state; k++) {
      const s = freshMatch(seed + k * 101, 'drizzle', 'saltyard');
      const ok = runUntil(s, cam, (m) => {
        if (m.half !== 2 || m.clock <= 18 * 60 || m.thread.side !== 0 || m.thread.stitches < want || !m.ball.owner || m.ball.owner.side !== 0) return false;
        if (distanceToGoal(m.ball.owner, 0, m.half) >= 26) return false;
        const c = m.ball.owner;
        const nearestOpp = Math.min(...m.teams[1].players.map((o) => Math.hypot(o.x - c.x, o.y - c.y)));
        return nearestOpp > 3.6;
      }, 300);
      if (ok) state = s;
    }
    if (!state) state = freshMatch(seed, 'drizzle', 'saltyard');
    state.humanSide = 0;
    state.cupRound = 'SEMI-FINAL';
    state.selected = state.ball.owner;
    state.teams[0].score = 2;
    state.teams[1].score = 1;
    state.crowd.roar = 0.9;
    state.crowd.wave = 0.5;
    const gx = attackGoalX(0, state.half);
    const focusX = customFocal > 0 && customFocal <= 860 ? 52.5 : gx === 0 ? Math.max(26, state.ball.x - 4) : Math.min(PITCH.length - 26, state.ball.x + 4);
    settleCamera(cam, focusX);
    if (customFocal > 0) cam.focal = customFocal;
    else cam.focal = 1140;
    // Aim toward the clearest open attacking teammate at least 11m away in open grass so the green pass arrow shines!
    const carrier = state.ball.owner;
    const mates = carrier ? state.teams[0].players.filter((m) => m !== carrier && !m.isKeeper && !m.sentOff) : [];
    const openMate = mates.sort((a, b) => Math.abs(a.x - gx) - Math.abs(b.x - gx)).find((m) => Math.hypot(m.x - carrier.x, m.y - carrier.y) > 11 && Math.hypot(m.x - carrier.x, m.y - carrier.y) < 30 && Math.abs(m.x - carrier.x) > 5);
    state.aim = openMate ? { x: openMate.x, y: openMate.y } : { x: gx, y: 31.6 };
    const who = carrier ? carrier.name : 'KELPMOUTH';
    state.commentary = { text: `${state.thread.stitches} STITCHES WOVEN BY ${who} — OPEN LANE FOR A LOADED SHOT`, t: state.t - 0.8, seen: state.events.length, priority: 6, said: 4 };
    renderMatch(ctx, cam, state);
  } else if (shot === 'pass') {
    // Wide full-pitch action shot showing BOTH goals and a live pass travelling through midfield!
    let state = null;
    for (let k = 0; k < 48 && !state; k++) {
      const s = freshMatch(seed + k * 71, 'evening', 'loom');
      const ok = runUntil(s, cam, (m) => m.phase === 'play' && m.clock > 14 * 60 && !m.ball.owner && m.ball.lastKick && m.ball.lastKick.kind === 'pass' && m.ball.trail.length >= 6 && Math.hypot(m.ball.vx, m.ball.vy) > 12, 300);
      if (ok) state = s;
    }
    if (!state) state = freshMatch(seed, 'evening', 'loom');
    state.humanSide = 0;
    state.cupRound = 'SEMI-FINAL';
    state.selected = state.ball.lastKick ? state.ball.lastKick.target ?? state.ball.lastKick.by : state.teams[0].players[8];
    settleCamera(cam, 52.5);
    cam.focal = 740;
    renderMatch(ctx, cam, state, { showAim: false });
  } else if (shot === 'goal') {
    const minStitches = Number(params.get('stitches') ?? 5);
    let state = null;
    for (let k = 0; k < 90 && !state; k++) {
      const s = freshMatch(seed + k * 37, 'evening', 'kiln');
      const ok = runUntil(s, cam, (m) => {
        if (m.phase !== 'goal' || m.phaseTime < 0.22 || m.phaseTime > 0.72 || !m.goals.length) return false;
        const g = m.goals[m.goals.length - 1];
        if (g.side !== 0 || g.stitches < minStitches) return false;
        const endX = attackGoalX(0, m.half);
        const lk = m.ball.lastKick;
        const shotKick = lk && lk.kind === 'parry' ? lk.shotKick : lk;
        const fx = shotKick && shotKick.fromX != null ? shotKick.fromX : endX;
        return Math.abs(fx - endX) <= 30;
      }, 300);
      if (ok) state = s;
    }
    if (!state) {
      // Fallback: accept any 4+ stitch goal from inside 34m.
      for (let k = 0; k < 60 && !state; k++) {
        const s = freshMatch(seed + k * 53, 'evening', 'kiln');
        const ok = runUntil(s, cam, (m) => m.phase === 'goal' && m.phaseTime > 0.22 && m.goals.length && m.goals[m.goals.length - 1].side === 0 && m.goals[m.goals.length - 1].stitches >= Math.min(4, minStitches), 300);
        if (ok) state = s;
      }
    }
    if (!state) state = freshMatch(seed, 'evening', 'kiln');
    state.cupRound = 'SEMI-FINAL';
    const endX = attackGoalX(0, state.half);
    const keeper = state.teams[1].players.find((p) => p.isKeeper);
    if (keeper && (!keeper.dive || keeper.dive < 0.25)) {
      keeper.dive = 0.75;
      keeper.diveDir = state.ball.y >= keeper.y ? 1 : -1;
    }
    settleCamera(cam, endX === 0 ? 23 : PITCH.length - 23);
    cam.focal = 1120;
    renderMatch(ctx, cam, state, { showAim: false });
  } else if (shot === 'fulltime' || shot === 'stats' || shot === 'loom' || shot === 'ratings') {
    const state = freshMatch(seed, 'drizzle', 'saltyard');
    runUntil(state, cam, (m) => m.phase === 'fulltime', 400);
    state.humanSide = 0;
    state.cupRound = 'SEMI-FINAL';
    const cup = drawCup('kel', seed);
    advanceCup(cup, 2, 0, 5, 2);
    state.reportTab = shot === 'stats' ? 1 : shot === 'loom' ? 2 : shot === 'ratings' ? 3 : 0;
    settleCamera(cam, state.ball.x);
    renderMatch(ctx, cam, state, { hud: false, showAim: false });
    drawFullTime(ctx, state, null, cup);
  }
  window.__shotReady = true;
  return true;
}

export { unproject, project };

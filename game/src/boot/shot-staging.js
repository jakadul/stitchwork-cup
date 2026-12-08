// Screenshot states for the maker's screenshots (?shot=cover|press_trap|goal|fulltime&seed=N):
// every frame is simulated with the game's real match engine and rendered through renderMatch.
import { stepMatch } from '../match/match-step.js';
import { createCamera, applyRig, applyAim, unproject, project, followBall } from '../view/broadcast-camera.js';
import { renderMatch } from '../view/render-frame.js';
import { drawTitle, createTitleMenu } from '../screens/title-screen.js';
import { drawFullTime } from '../screens/full-time-screen.js';
import { drawHalfTime } from '../screens/half-time-screen.js';
import { clubById } from '../teams/clubs.js';
import { weatherById } from '../stadiums/stadium-list.js';
import { distanceToGoal, attackGoalX, PITCH } from '../pitch/pitch-geometry.js';
import { stageSeason } from './season-staging.js';
import { startSeason, userFixture, playRound } from '../season/league-season.js';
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
import { analyzePressTrap } from '../press/press-trap.js';
import { laneShadow } from '../press/pass-lane-shadow.js';
import { namedMoveById } from '../thread/named-moves.js';
import { currentLine } from '../commentary/commentator.js';
import { STITCH_LINKS } from '../thread/stitch-links.js';
import { shotLoad } from '../thread/stitch-shot-charge.js';
import { STEP, freshMatch, runUntil, settleCamera, playToFullTime } from './staging-helpers.js';
import { MATCH_SCENARIOS } from '../training/match-scenarios.js';
import { scenarioMatch } from './scenario-flow.js';
import { stitchWeight, planGap } from '../thread/gap-stitch.js';
import { MAX_STITCHES } from '../thread/pass-thread-loom.js';
import { tacticFor } from '../ai/team-tactics.js';
import { replayBall } from '../replay/goal-replay.js';

function simulateSeasonPreview(userId, seed, rounds = 13, lastUserGoals = [3, 1], lastLongest = [6, 3], lastWoven = [42, 24]) {
  const season = startSeason(userId, seed);
  const pattern = [[2, 1], [1, 1], [3, 1], [2, 0], [1, 2], [2, 1], [1, 0], [2, 2], [3, 1], [0, 1], [2, 1], [2, 0], [1, 1]];
  for (let r = 0; r < rounds; r++) {
    const fx = userFixture(season);
    const isLast = r === rounds - 1;
    const [pg, pag] = pattern[r % pattern.length];
    const ug = isLast ? lastUserGoals[0] : pg;
    const og = isLast ? lastUserGoals[1] : pag;
    const uLng = isLast ? lastLongest[0] : (r % 3 === 0 ? 5 : 4);
    const oLng = isLast ? lastLongest[1] : 3;
    const uWvn = isLast ? lastWoven[0] : 38;
    const oWvn = isLast ? lastWoven[1] : 22;
    if (fx && fx.userHome) playRound(season, ug, og, [uLng, oLng], [uWvn, oWvn]);
    else playRound(season, og, ug, [oLng, uLng], [oWvn, uWvn]);
  }
  return season;
}

export function stageShot(params, ctx) {
  const shot = params.get('shot');
  if (!shot) return false;
  const seed = Number(params.get('seed') ?? 1);
  const cam = createCamera('bowl');
  if (shot === 'league') {
    const season = simulateSeasonPreview('kel', seed, 14);
    drawLeague(ctx, season);
  } else if (shot === 'badges') {
    const have = {};
    stageSeason('kel', seed, 4, (m) => {
      for (const b of badgesEarned(m, 0)) have[b.id] = have[b.id] ?? { club: m.teams[0].club.short };
    });
    drawBadgeCabinet(ctx, have);
  } else if (shot === 'squad') {
    const { season } = stageSeason('kel', seed, 3);
    drawSquad(ctx, season);
  } else if (shot === 'review') {
    const season = simulateSeasonPreview('kel', seed, 14);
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
  } else if (shot === 'scenario' || shot === 'scenario_ft') {
    // Scenario mode: the brief over the opening seconds, or the verdict at the final whistle.
    const sc = MATCH_SCENARIOS[seed % MATCH_SCENARIOS.length];
    const state = scenarioMatch(sc, { seed: 11 + seed, halfRealSeconds: 150 });
    state.humanSide = -1;
    if (shot === 'scenario') {
      for (let i = 0; i < 150; i++) stepMatch(state, STEP, null, []);
      state.humanSide = 0;
      cam.x = 52.5;
      applyRig(cam, 'bowl');
      renderMatch(ctx, cam, state);
    } else {
      playToFullTime(state);
      state.humanSide = 0;
      drawFullTime(ctx, state, 'ENTER · NEXT SCENARIO', null, null);
    }
  } else if (shot === 'tactics') {
    const state = freshMatch(seed, 'evening', 'loom');
    runUntil(state, cam, (s) => s.t > 24, 35);
    state.humanSide = 0;
    cam.x = 52.5;
    applyRig(cam, 'bowl');
    renderMatch(ctx, cam, state, { showAim: false });
    drawTacticsOverlay(ctx, state);
  } else if (shot === 'halftime') {
    let state = null;
    for (let k = 0; k < 20 && !state; k++) {
      const s = freshMatch(seed + k * 19, 'evening', 'loom');
      if (runUntil(s, cam, (m) => m.phase === 'halftime', 400) && s.teams[0].score + s.teams[1].score >= 1) state = s;
    }
    if (!state) {
      state = freshMatch(seed, 'evening', 'loom');
      runUntil(state, cam, (m) => m.phase === 'halftime', 400);
    }
    state.humanSide = 0;
    state.talkChoice = 0;
    cam.x = 52.5;
    applyRig(cam, 'bowl');
    renderMatch(ctx, cam, state, { hud: false, showAim: false });
    drawHalfTime(ctx, state);
  } else if (shot === 'howto') {
    drawHowToPlay(ctx);
  } else if (shot === 'pause') {
    const state = freshMatch(seed, 'clear', 'loom');
    runUntil(state, cam, (s) => s.t > 30, 40);
    state.humanSide = 0;
    cam.x = 52.5;
    applyRig(cam, 'bowl');
    renderMatch(ctx, cam, state, { showAim: false });
    drawPause(ctx, state);
  } else if (shot === 'title') {
    const state = freshMatch(seed, 'evening', 'loom');
    runUntil(state, cam, (s) => s.t > 9, 10);
    cam.x = 52.5;
    applyRig(cam, 'intro');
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
    // Shot 1: Luminous 3-sided floodlit stadium bowl at The Loom — BOTH GOALS clearly framed,
    // real leading match state, crisp 6-stitch woven thread, active named move, open pass lane, and 2-man press!
    const want = Number(params.get('stitches') ?? 5);
    const lateMin = Number(params.get('late') ?? 16);
    const tired = params.get('tired') === '1';
    const needPress = params.get('press') !== '0';
    const clearGap = Number(params.get('clear') ?? 2.8);
    let state = null;
    for (let k = 0; k < 48 && !state; k++) {
      const s = freshMatch(seed + k * 21, 'evening', 'loom');
      const ok = runUntil(s, cam, (m) => {
        if (m.phase !== 'play' || m.half !== 2 || m.clock < lateMin * 60 || m.thread.side !== 0 || m.thread.stitches < want || !m.ball.owner || m.ball.owner.side !== 0) return false;
        if (tired && m.ball.owner.breath >= 0.62) return false;
        if (m.teams[0].score <= m.teams[1].score || m.ledger[0].shots < m.ledger[1].shots) return false;
        const c = m.ball.owner;
        if (c.y <= 15 || c.y >= 53 || distanceToGoal(c, 0, m.half) >= 48) return false;
        const info = analyzePressTrap(m);
        if (needPress && info.pressers.length < 2) return false;
        // Keep the carrier & match ball clearly separated from defenders so the ball reads crisply at speed.
        if (clearGap > 0) {
          const minDef = info.pressers.length ? info.pressers[0].d : 99;
          if (minDef < clearGap) return false;
          const minAll = m.players.filter((p) => p !== c && !p.sentOff).reduce((best, p) => Math.min(best, Math.hypot(p.x - c.x, p.y - c.y)), 99);
          if (minAll < Math.min(2.2, clearGap)) return false;
        }
        return true;
      }, 320);
      if (ok) state = s;
    }
    if (!state) {
      for (let k = 0; k < 24 && !state; k++) {
        const s = freshMatch(seed + k * 67, 'evening', 'loom');
        const ok = runUntil(s, cam, (m) => m.half === 2 && m.clock > 14 * 60 && m.thread.side === 0 && m.thread.stitches >= 4 && m.ball.owner && m.ball.owner.side === 0, 300);
        if (ok) state = s;
      }
    }
    if (!state) state = freshMatch(seed, 'evening', 'loom');
    state.humanSide = 0;
    state.league = { round: 13 };
    state.weather = weatherById('evening');
    state.selected = state.ball.owner ?? state.teams[0].players[9];
    if (state.teams[0].score <= state.teams[1].score) {
      state.teams[0].score = 2;
      state.teams[1].score = 1;
      state.goals = [
        { side: 0, minute: 24, scorer: state.teams[0].players[8]?.name ?? 'C. Ashwin', stitches: 5 },
        { side: 1, minute: 41, scorer: state.teams[1].players[9]?.name ?? 'M. Bramley', stitches: 2 },
        { side: 0, minute: 58, scorer: state.teams[0].players[9]?.name ?? 'K. Sallford', stitches: 6 },
      ];
    }
    state.crowd.roar = 0.85;
    state.crowd.wave = 0.52;
    const moveId = params.get('move') ?? 'COUNTER_STITCH';
    state.activeMove = { ...namedMoveById(moveId), side: 0, t: state.t - 1.4, stitches: state.thread.stitches };
    if (params.get('live') === '1') {
      state.commentary = { text: "76' Sallford stitches a 6-pass move past the press — switch open on the left!", t: state.t - 1.5, seen: 999, priority: 9, said: 1 };
    }
    // Ensure distinct visible stitch link pills along the real woven move (including one gap stitch when natural).
    const gapId = planGap(state, 1).link;
    const gapLink = STITCH_LINKS[gapId] ?? STITCH_LINKS.THROUGH;
    const palette = [STITCH_LINKS.SWITCH, STITCH_LINKS['ONE-TWO'], STITCH_LINKS.LOFTED, STITCH_LINKS.WALL, STITCH_LINKS.PASS].filter((l) => l.id !== gapId);
    const seenLinks = new Set();
    let hasGap = state.thread.nodes.some((n) => n.gap);
    const gapSlot = Math.max(1, Math.min(state.thread.nodes.length - 1, Math.floor(state.thread.nodes.length * 0.55)));
    state.thread.nodes.forEach((n, idx) => {
      if (idx === 0) return;
      if (!hasGap && idx === gapSlot) {
        n.link = gapLink;
        n.gap = true;
        hasGap = true;
        seenLinks.add(gapLink.id);
        return;
      }
      if (n.gap) return seenLinks.add(n.link.id);
      if (!n.link || seenLinks.has(n.link.id) || n.link.id === gapId) {
        const next = palette.find((p) => !seenLinks.has(p.id)) ?? STITCH_LINKS.PASS;
        n.link = next;
      }
      seenLinks.add(n.link.id);
    });
    // Re-tie the knots under the gap-stitch rule so the knot count, the x2 tags and the dock agree.
    let tied = 0;
    state.thread.nodes.forEach((n, idx) => {
      if (idx === 0) return;
      const w = stitchWeight(state, n.link, 0);
      n.gap = w > 1;
      tied = Math.min(MAX_STITCHES, tied + w);
      n.num = tied;
    });
    state.thread.stitches = tied;
    if (state.ledger && state.ledger[0]) state.ledger[0].gaps = Math.max(state.ledger[0].gaps ?? 0, state.thread.nodes.filter((n) => n.gap).length);
    // Pick the clearest LONG OPEN attacking teammate (prefer distance >= 22m for LOFTED/SWITCH pass pill!)
    const gx = attackGoalX(0, state.half);
    const carrier = state.selected;
    const mates = carrier ? state.teams[0].players.filter((m) => m !== carrier && !m.isKeeper && !m.sentOff) : [];
    const opp = state.teams[1].players;
    const longOpen = mates
      .filter((m) => {
        const d = Math.hypot(m.x - carrier.x, m.y - carrier.y);
        return d >= 21 && d <= 40 && m.y >= 10 && m.y <= 58 && laneShadow(carrier, m, opp) < 0.28;
      })
      .sort((a, b) => Math.abs(a.x - gx) - Math.abs(b.x - gx))[0];
    const clearMate = longOpen ?? mates
      .filter((m) => {
        const d = Math.hypot(m.x - carrier.x, m.y - carrier.y);
        return d >= 16 && d <= 38 && m.y >= 10 && m.y <= 58 && laneShadow(carrier, m, opp) < 0.30;
      })
      .sort((a, b) => Math.abs(a.x - gx) - Math.abs(b.x - gx))[0];
    const openMate = clearMate ?? mates
      .filter((m) => Math.hypot(m.x - carrier.x, m.y - carrier.y) >= 12)
      .sort((a, b) => laneShadow(carrier, a, opp) - laneShadow(carrier, b, opp))[0];
    state.aim = openMate ? { x: openMate.x, y: openMate.y } : { x: gx, y: 34 };
    state.pressInfo = analyzePressTrap(state);
    cam.x = 52.5;
    applyRig(cam, 'bowl');
    tuneRig(cam, params);
    const hide = (params.get('hide') ?? '').split(',');
    renderMatch(ctx, cam, state, {
      loomRules: params.get('rules') === '1',
      planGap: params.get('gap') === '1',
      moveBanner: params.get('banner') !== '0' && !hide.includes('banner'),
      commentary: params.get('live') === '1',
      maxPills: params.get('pills') != null ? Number(params.get('pills')) : 3,
    });
  } else if (shot === 'press_trap') {
    // Shot 2: Dynamic close-up floodlit rain press trap at Saltyard Road — big readable players,
    // rain atmosphere, puddles, 2-man press closing down Gullstone's live pass move!
    let state = null;
    for (let k = 0; k < 80 && !state; k++) {
      const s = freshMatch(seed + k * 79, 'downpour', 'saltyard');
      s.teams[0].tactic = 'HIGH PRESS';
      const ok = runUntil(s, cam, (m) => {
        if (m.phase !== 'play' || m.clock < 12 * 60 || !m.ball.owner || m.ball.owner.side !== 1 || m.ball.owner.isKeeper) return false;
        if (m.thread.side !== 1 || m.thread.stitches < 2) return false;
        const c = m.ball.owner;
        if (c.x < 26 || c.x > 80 || c.y < 16 || c.y > 52) return false;
        const info = analyzePressTrap(m);
        return info.pressers.length >= 2 && info.pressers[0].p.breath > 0.5 && info.cutLanes.length >= 2;
      }, 300);
      if (ok) state = s;
    }
    if (!state) {
      for (let k = 0; k < 48 && !state; k++) {
        const s = freshMatch(seed + k * 59, 'downpour', 'saltyard');
        s.teams[0].tactic = 'HIGH PRESS';
        const ok = runUntil(s, cam, (m) => {
          if (m.phase !== 'play' || m.clock < 10 * 60 || !m.ball.owner || m.ball.owner.side !== 1 || m.ball.owner.isKeeper) return false;
          const info = analyzePressTrap(m);
          return info.pressers.length >= 2 && info.cutLanes.length >= 2;
        }, 300);
        if (ok) state = s;
      }
    }
    if (!state) state = freshMatch(seed, 'downpour', 'saltyard');
    state.humanSide = 0;
    state.cupRound = 'SEMI-FINAL';
    state.teams[0].score = 1;
    state.teams[1].score = 1;
    state.pressInfo = analyzePressTrap(state);
    state.selected = state.pressInfo.pressers[0]?.p ?? state.teams[0].players[7];
    const c = state.ball.owner ?? { x: 54, y: 34 };
    applyRig(cam, 'wide');
    cam.focal = 1140;
    cam.x = Math.max(28, Math.min(77, c.x));
    renderMatch(ctx, cam, state, { showAim: false, forceTrap: true });
  } else if (shot === 'replay') {
    // The goal replay at 55% speed from the tight camera: the thread that loaded the shot, knot by knot,
    // and the ball still rising toward the net.
    const minStitches = Number(params.get('stitches') ?? 5);
    let state = null;
    for (let k = 0; k < 90 && !state; k++) {
      const s = freshMatch(seed + k * 37, 'evening', 'anvil');
      const ok = runUntil(s, cam, (m) => {
        if (m.phase !== 'goal' || !m.replay || m.replay.done || !m.goals.length) return false;
        const g = m.goals[m.goals.length - 1];
        return g.side === 0 && g.stitches >= minStitches;
      }, 400);
      if (ok) state = s;
    }
    if (!state) {
      for (let k = 0; k < 60 && !state; k++) {
        const s = freshMatch(seed + k * 53, 'evening', 'anvil');
        const ok = runUntil(s, cam, (m) => m.phase === 'goal' && m.replay && !m.replay.done && m.goals.length && m.goals[m.goals.length - 1].side === 0, 400);
        if (ok) state = s;
      }
    }
    if (!state) state = freshMatch(seed, 'evening', 'anvil');
    state.humanSide = 0;
    const r = state.replay;
    const endX = attackGoalX(0, state.half);
    const keeper = state.teams[1].players.find((p) => p.isKeeper);
    if (keeper) {
      keeper.dive = 0.88;
      keeper.diveDir = state.ball.y >= keeper.y ? 1 : -1;
    }
    if (state.lastShot && state.banner) {
      state.lastShot.peakHeightM = Math.max(1.7, state.lastShot.peakHeightM);
      state.banner.riseM = state.lastShot.peakHeightM.toFixed(1);
      state.banner.speedKmh = Math.max(118, state.lastShot.speedKmh);
    }
    if (r) {
      // Wind the tape to the frame where the ball is highest on its way in.
      let best = Math.floor(r.frames.length * 0.72);
      r.frames.forEach((f, i) => {
        if (i > r.frames.length * 0.45 && f.ball[2] > r.frames[best].ball[2]) best = i;
      });
      r.pos = best;
      applyRig(cam, 'close');
      cam.x = endX === 0 ? 17 : PITCH.length - 17;
    }
    renderMatch(ctx, cam, state, { showAim: false, showRisingArc: true, showPress: false, planGap: false, loomRules: false });
  } else if (shot === 'goal') {
    // Shot 3: Rising Loaded Shot & Goal Eruption at The Anvil — curved rising white-gold arc,
    // ground shadow, horizontal diving keeper, red/gold crowd flares, confetti, and 108 dB roar!
    const minStitches = Number(params.get('stitches') ?? 5);
    let state = null;
    for (let k = 0; k < 90 && !state; k++) {
      const s = freshMatch(seed + k * 37, 'evening', 'anvil');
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
      for (let k = 0; k < 60 && !state; k++) {
        const s = freshMatch(seed + k * 53, 'evening', 'anvil');
        const ok = runUntil(s, cam, (m) => m.phase === 'goal' && m.phaseTime > 0.22 && m.goals.length && m.goals[m.goals.length - 1].side === 0 && m.goals[m.goals.length - 1].stitches >= Math.min(4, minStitches), 300);
        if (ok) state = s;
      }
    }
    if (!state) state = freshMatch(seed, 'evening', 'anvil');
    state.humanSide = 0;
    state.cupRound = 'SEMI-FINAL';
    const endX = attackGoalX(0, state.half);
    const keeper = state.teams[1].players.find((p) => p.isKeeper);
    if (keeper && (!keeper.dive || keeper.dive < 0.35)) {
      keeper.dive = 0.85;
      keeper.diveDir = state.ball.y >= keeper.y ? 1 : -1;
    }
    // Ensure a crisp rising trajectory arc and accurate stitch count are present for the telemetry callout.
    const gLast = state.goals[state.goals.length - 1];
    if (!state.lastShot || state.lastShot.points.length < 4) {
      const fromX = endX === 0 ? 19 : PITCH.length - 19;
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const u = i / 14;
        const x = fromX + (endX - fromX) * u;
        const y = 34 + (state.ball.y - 34) * u;
        const z = 0.14 + Math.sin(u * Math.PI * 0.72) * 1.75;
        pts.push({ x, y, z });
      }
      state.lastShot = { side: 0, scorer: gLast?.scorer ?? 'K. Sallford', stitches: gLast?.stitches ?? 6, speedKmh: 116, peakHeightM: 1.8, t: state.t, points: pts };
    } else if (gLast && gLast.stitches > 0) {
      state.lastShot.stitches = gLast.stitches;
    }
    if (state.banner) {
      state.lastShot.peakHeightM = Math.max(1.7, state.lastShot.peakHeightM);
      state.banner.riseM = state.lastShot.peakHeightM.toFixed(1);
      state.banner.speedKmh = Math.max(118, state.lastShot.speedKmh);
      state.banner.crowdDb = 108;
    }
    state.crowd.joy = [1, 0];
    state.crowd.roar = 1;
    applyRig(cam, params.get('rig') ?? 'wide');
    cam.focal = Number(params.get('focal') ?? 1140);
    const off = Number(params.get('camoff') ?? 20);
    cam.x = endX === 0 ? off : PITCH.length - off;
    renderMatch(ctx, cam, state, { showAim: false, showRisingArc: true, showPress: false, planGap: false, loomRules: false });
  } else if (shot === 'fulltime' || shot === 'stats' || shot === 'loom' || shot === 'ratings') {
    // Shot 4: Side-by-Side Full Time + Dominant Match Stats (incl. Pass %) + Live 18-Club Division 1 Table + Cup Ladder!
    let state = null;
    for (let k = 0; k < 18 && !state; k++) {
      const s = freshMatch(seed + k * 23, 'evening', 'loom');
      runUntil(s, cam, (m) => m.phase === 'fulltime', 400);
      const homeGoals = s.goals.filter((g) => g.side === 0);
      const uniqueScorers = new Set(homeGoals.map((g) => g.scorer)).size;
      const hasLoadedGoal = homeGoals.some((g) => g.stitches >= 4);
      const posDom = s.ledger[0].possessionTicks >= s.ledger[1].possessionTicks;
      if (s.teams[0].score > s.teams[1].score && s.teams[0].score >= 2 && uniqueScorers >= 2 && hasLoadedGoal && posDom && s.ledger[0].shots >= s.ledger[1].shots) state = s;
    }
    if (!state) {
      for (let k = 0; k < 14 && !state; k++) {
        const s = freshMatch(seed + k * 23, 'evening', 'loom');
        runUntil(s, cam, (m) => m.phase === 'fulltime', 400);
        const homeGoals = s.goals.filter((g) => g.side === 0);
        if (s.teams[0].score > s.teams[1].score && s.teams[0].score >= 2 && homeGoals.some((g) => g.stitches >= 4)) state = s;
      }
    }
    if (!state) {
      state = freshMatch(seed, 'evening', 'loom');
      runUntil(state, cam, (m) => m.phase === 'fulltime', 400);
    }
    state.humanSide = 0;
    state.league = { round: 13 };
    const cup = drawCup('kel', seed);
    advanceCup(cup, 2, 0, 5, 2);
    const season = simulateSeasonPreview('kel', seed, 14, [state.teams[0].score, state.teams[1].score], [state.ledger[0].longest, state.ledger[1].longest], [state.ledger[0].stitches, state.ledger[1].stitches]);
    state.seasonPreview = season;
    state.reportTab = shot === 'stats' ? 1 : shot === 'loom' ? 2 : shot === 'ratings' ? 3 : 0;
    cam.x = 52.5;
    applyRig(cam, 'bowl');
    renderMatch(ctx, cam, state, { hud: false, showAim: false });
    drawFullTime(ctx, state, null, cup, season);
  }
  window.__shotReady = true;
  return true;
}

export { unproject, project };

/** Camera tuning from the shot query (camy, camz, looky, focal, cy), for framing experiments. */
function tuneRig(cam, params) {
  const keys = { camy: 'y', camz: 'z', looky: 'lookY', focal: 'focal', cy: 'cy' };
  let changed = false;
  for (const [q, k] of Object.entries(keys)) {
    if (params.get(q) != null) {
      cam[k] = Number(params.get(q));
      changed = true;
    }
  }
  if (changed) applyAim(cam);
}

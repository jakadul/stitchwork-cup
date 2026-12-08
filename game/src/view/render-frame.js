// Draws one broadcast frame, back to front: sky, stands and crowd, canopy overhang, boards,
// polished grass and lines, goals, thread, players/ball/confetti sorted by depth, floodlight cones,
// and clean broadcast HUD graphics.
import { project } from './broadcast-camera.js';
import { drawSky, drawMainStand, drawBoards, drawEndStands } from './sky-and-stands.js';
import { drawCrowd } from '../crowd/crowd-draw.js';
import { drawStadiumCanopy, drawLightCones } from './stadium-lights-draw.js';
import { drawGrass, drawMarkings } from './pitch-draw.js';
import { drawPitchPolish } from './pitch-texture-draw.js';
import { drawGoal } from './goal-frame-draw.js';
import { drawPlayer } from './player-figure-draw.js';
import { drawBall } from './ball-draw.js';
import { drawTurfSpray } from './turf-spray-draw.js';
import { drawGoalConfetti } from './confetti-draw.js';
import { drawThread, THREAD_COLOURS } from '../thread/thread-glow-draw.js';
import { drawAim, drawAimPill, drawSelectedRing } from './aim-reticle-draw.js';
import { drawRain, drawDuskTint } from './weather-draw.js';
import { drawFloodlightGlow } from './floodlight-glow.js';
import { drawScoreboard } from '../hud/scoreboard-hud.js';
import { drawThreadMeter } from '../hud/thread-meter-hud.js';
import { drawRadar } from '../hud/radar-hud.js';
import { drawActionDock } from '../hud/action-dock-hud.js';
import { drawSubToast } from '../hud/sub-toast-hud.js';
import { drawCommentary } from '../hud/commentary-bar.js';
import { drawScenarioCard } from '../hud/scenario-card.js';
import { drawLoomRules, drawPlanGap, loomCardUp } from '../hud/plan-gap-hud.js';
import { drawMoveBanner } from '../hud/move-banner-hud.js';
import { drawPressOverlay } from '../press/press-trap.js';
import { drawRisingShotArc } from '../ball/shot-telemetry.js';
import { drawGoalBanner } from '../screens/goal-banner.js';
import { drawMatchIntro } from '../screens/match-intro-card.js';
import { PITCH } from '../pitch/pitch-geometry.js';
import { withReplayFrame } from '../replay/goal-replay.js';
import { drawReplayBadge } from '../replay/replay-badge-draw.js';
import { drawChant } from '../crowd/crowd-chant.js';
import { drawPitchWear } from './pitch-wear-draw.js';
import { drawPuddles } from './puddle-draw.js';
import { drawBanners } from '../crowd/tifo-banners.js';
import { officialSprites } from './officials-draw.js';
import { drawRocketTrail } from './rocket-trail-draw.js';

function netRipple(state, gx) {
  const fx = state.fx.filter((f) => f.kind === 'net' && f.x === gx).pop();
  return fx ? { y: fx.y, z: Math.min(2.2, fx.z + 0.4), age: state.t - fx.t } : null;
}

export function renderMatch(ctx, cam, state, opts = {}) {
  drawSky(ctx, state.stadium, state.weather);
  drawMainStand(ctx, cam, state.stadium, state.t);
  drawEndStands(ctx, cam, state.stadium);
  drawCrowd(ctx, cam, state);
  drawStadiumCanopy(ctx, state.weather, state.t);
  if (!state.banner) drawChant(ctx, state);
  drawGrass(ctx, cam, state.weather);
  drawPitchPolish(ctx, cam, state.weather, state.t);
  drawBoards(ctx, cam, state.teams[0].club);
  drawBanners(ctx, cam, state);
  drawPitchWear(ctx, cam, state);
  drawPuddles(ctx, cam, state);
  drawMarkings(ctx, cam);
  // The goal further from the camera's centre is drawn first so players overlap it naturally.
  const goals = [0, PITCH.length].sort((a, b) => Math.abs(b - cam.x) - Math.abs(a - cam.x));
  drawGoal(ctx, cam, goals[0], netRipple(state, goals[0]));
  withReplayFrame(state, () => drawPlay(ctx, cam, state, opts));
  drawGoal(ctx, cam, goals[1], netRipple(state, goals[1]));
  drawGoalConfetti(ctx, cam, state);
  if (opts.showRisingArc || state.phase === 'goal') drawRisingShotArc(ctx, cam, state);
  if (opts.showPress !== false) drawPressOverlay(ctx, cam, state, opts);
  if (opts.showAim !== false && state.humanSide >= 0) drawAimPill(ctx, cam, state);
  drawRain(ctx, state.weather, state.t);
  drawDuskTint(ctx, state.weather);
  drawLightCones(ctx, state.weather, state.t);
  drawFloodlightGlow(ctx, cam, state.weather, state.t);
  if (state.replay && !state.replay.done) return drawReplayBadge(ctx, state);
  if (opts.hud === false) return;
  drawScoreboard(ctx, state);
  if (state.phase === 'kickoff' && state.half === 1 && state.goals.length === 0) return drawMatchIntro(ctx, state);
  if (opts.ruleCards !== false) {
    if (opts.loomRules !== false && loomCardUp(state)) drawLoomRules(ctx, state);
    if (opts.planGap === true || (opts.planGap !== false && loomCardUp(state))) drawPlanGap(ctx, state);
  }
  const briefUp = state.scenario && state.t - (state.scenarioT ?? 0) < 9;
  if (opts.moveBanner !== false && state.phase === 'play' && !state.banner && !briefUp && !state.drill) drawMoveBanner(ctx, state);
  drawSubToast(ctx, state);
  drawScenarioCard(ctx, state);
  if (state.banner) drawGoalBanner(ctx, state);
  else if (opts.commentary !== false) drawCommentary(ctx, state);
  drawActionDock(ctx, state);
}

/** The thread, the aim, then players, turf spray and ball sorted far to near. */
function drawPlay(ctx, cam, state, opts) {
  drawThread(ctx, cam, state, opts);
  drawTurfSpray(ctx, cam, state);
  if (opts.showAim !== false && state.humanSide >= 0) drawAim(ctx, cam, state);
  const sel = state.selected;
  if (sel) drawSelectedRing(ctx, cam, sel, THREAD_COLOURS[sel.side]);
  const sprites = state.players.map((p) => ({ y: p.y, p })).concat([{ y: state.ball.y - 0.01, ball: true }], officialSprites(ctx, cam, state));
  sprites.sort((a, b) => b.y - a.y);
  for (const s of sprites) {
    if (s.draw) s.draw();
    else if (s.ball) {
      drawRocketTrail(ctx, cam, state);
      drawBall(ctx, cam, state.ball, state.t);
    }
    else if (!s.p.sentOff) drawPlayer(ctx, cam, s.p, state.teams[s.p.side].kit, { label: s.p === sel || s.p.tag, labelColor: THREAD_COLOURS[s.p.side] });
  }
}

export { project };

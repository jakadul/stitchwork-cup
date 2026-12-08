// STITCHWORK CUP — every pass loads the shot.
// Signature rule modules load first in depth-first outline order: pass-thread weaving, shot charge,
// possession stitching, hold fray, thread ledger, tactical doctrines, live formations, expected goals,
// momentum wave, rivalries, cup storylines, badges, penalty shootout, training drills, manual subs,
// slide tackles, goal confetti, stadium lights, diving keeper, then match flow and view.
import '../thread/pass-thread-loom.js';
import '../thread/stitch-shot-charge.js';
import '../thread/possession-stitcher.js';
import '../thread/fray-on-hold.js';
import '../thread/thread-ledger.js';
import '../tactics/thread-doctrine.js';
import '../teams/formations.js';
import '../ai/team-tactics.js';
import '../stats/expected-goals.js';
import '../stats/momentum-wave.js';
import '../set-pieces/throw-in.js';
import '../view/stadium-lights-draw.js';
import '../view/pitch-texture-draw.js';
import '../view/keeper-dive-draw.js';
import '../view/confetti-draw.js';
import '../celebrate/goal-confetti.js';
import '../tactics/tactics-overlay.js';
import '../tactics/tactics-presets.js';
import '../breath/manual-sub.js';
import '../breath/tired-substitution.js';
import '../breath/breath-bank.js';
import '../press/slide-tackle.js';
import '../press/press-tackle.js';
import '../press/press-trap-picker.js';
import '../press/pass-lane-shadow.js';
import '../ai/pressing-line.js';
import '../match/added-time.js';
import '../ball/ball-flight.js';
import '../set-pieces/penalty-shootout.js';
import '../training/weave-drills.js';
import '../season/club-rivalries.js';
import '../records/stitch-badges.js';
import '../season/season-review.js';
import '../season/press-questions.js';
import '../season/cup-storylines.js';
import '../rules/foul-whistle.js';
import '../rules/offside-flag.js';
import '../set-pieces/corner-cross.js';
import '../set-pieces/free-kick-strike.js';
import '../ball/header-strike.js';
import '../ai/counter-attack.js';
import '../ai/through-ball-runs.js';
import '../ai/carrier-brain.js';
import '../match/match-step.js';
import '../replay/goal-replay.js';
import '../commentary/commentator.js';
import '../season/league-season.js';
import { createCamera, project } from '../view/broadcast-camera.js';
import { createInput, takeActions, takeClicks } from '../control/keyboard-mouse.js';
import { createTitleMenu } from '../screens/title-screen.js';
import { drawHowToPlay } from '../screens/how-to-play-screen.js';
import { drawBadgeCabinet } from '../screens/badge-cabinet-screen.js';
import { toggleMute } from '../audio/match-sounds.js';
import { stageShot } from './shot-staging.js';
import { newMatch } from './match-factory.js';
import { titleFrame, TITLE_FOCAL } from './title-flow.js';
import { cupFrame } from './cup-flow.js';
import { leagueFrame, pressFrame, squadFrame } from './league-flow.js';
import { shootoutFrame } from './shootout-flow.js';
import { matchFrame } from './match-flow.js';
import { runLoop } from './frame-loop.js';

export { TITLE_FOCAL };

export function startApp(canvas) {
  const ctx = canvas.getContext('2d');
  const input = createInput(canvas);
  const app = { ctx, input, screen: 'title', menu: createTitleMenu(), match: null, cam: createCamera(), cup: null, season: null, shootout: null, training: null, attract: null, t: 0 };
  app.attract = newMatch(app, { attract: true });
  window.__stitchwork = app; // read by tools/playtest.py to check the match from outside
  app.screenOf = (x, y) => project(app.cam, x, y, 0);

  function frame(dt, draw) {
    app.t += dt;
    const actions = takeActions(input);
    const clicks = takeClicks(input);
    if (actions.includes('mute')) toggleMute();
    if (app.screen === 'title') return titleFrame(app, dt, draw, actions, clicks);
    if (app.screen === 'howto') {
      if (draw) drawHowToPlay(ctx);
      if (actions.includes('pause') || actions.includes('confirm') || clicks.length) app.screen = 'title';
      return;
    }
    if (app.screen === 'badges') {
      if (draw) drawBadgeCabinet(ctx);
      if (actions.includes('pause') || actions.includes('confirm') || clicks.length) app.screen = 'title';
      return;
    }
    if (app.screen === 'shootout') return shootoutFrame(app, dt, draw, actions, clicks);
    if (app.screen === 'league') return leagueFrame(app, draw, actions, clicks);
    if (app.screen === 'press') return pressFrame(app, draw, actions, clicks);
    if (app.screen === 'squad') return squadFrame(app, draw, actions, clicks);
    if (app.screen === 'cup') return cupFrame(app, draw, actions, clicks);
    return matchFrame(app, dt, draw, actions, clicks);
  }

  if (stageShot(new URLSearchParams(location.search), ctx)) return;
  runLoop(frame);
}

startApp(document.getElementById('pitch-canvas'));

// STITCHWORK CUP — every pass loads the shot.
// The rule's modules load first: the pass thread, what its stitches buy a shot, how possession stitches
// or snaps it, how a held ball frays it, and what the thread is worth in the report (thread xG, the
// momentum wave, the season's verdict, the press room, the badges); then pressing, breath and the
// bench; the referee and set pieces; the computer's football brain; the match itself; replays,
// commentary and the league; then the view.
import '../thread/pass-thread-loom.js';
import '../thread/stitch-shot-charge.js';
import '../thread/possession-stitcher.js';
import '../thread/fray-on-hold.js';
import '../thread/thread-ledger.js';
import '../stats/expected-goals.js';
import '../stats/momentum-wave.js';
import '../season/season-review.js';
import '../season/press-questions.js';
import '../records/stitch-badges.js';
import '../press/press-tackle.js';
import '../press/press-trap-picker.js';
import '../press/pass-lane-shadow.js';
import '../breath/breath-bank.js';
import '../breath/tired-substitution.js';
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
import { matchFrame } from './match-flow.js';
import { runLoop } from './frame-loop.js';

export { TITLE_FOCAL };

export function startApp(canvas) {
  const ctx = canvas.getContext('2d');
  const input = createInput(canvas);
  const app = { ctx, input, screen: 'title', menu: createTitleMenu(), match: null, cam: createCamera(), cup: null, season: null, attract: null, t: 0 };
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

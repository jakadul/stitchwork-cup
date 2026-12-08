// Everything that watches the match rather than plays it, once a tick: fading snaps, the replay tape,
// the weather front, pitch wear, position samples, the crowd, the chants and the commentator.
import { recordFrame } from '../replay/replay-recorder.js';
import { wearPitch } from '../pitch/pitch-wear.js';
import { samplePositions } from '../stats/position-sampler.js';
import { updateCrowd } from '../crowd/crowd-roar.js';
import { updateChant } from '../crowd/crowd-chant.js';
import { updateCommentary } from '../commentary/commentator.js';
import { updateOfficials } from '../rules/referee-position.js';
import { stepFront } from '../stadiums/weather-front.js';
import { stepGoalConfetti } from '../celebrate/goal-confetti.js';

export function stepAmbience(state, dt) {
  updateOfficials(state, dt);
  if (state.phase === 'play') stepFront(state, dt);
  state.snaps = state.snaps.filter((s) => state.t - s.t < 2.2);
  if (state.phase === 'play' || state.phase === 'dead') recordFrame(state);
  wearPitch(state, dt);
  if (state.phase === 'play') samplePositions(state, dt);
  updateCrowd(state, dt);
  stepGoalConfetti(state, dt);
  updateChant(state, dt);
  updateCommentary(state);
}

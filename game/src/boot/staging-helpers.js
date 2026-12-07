// The pieces every screenshot state shares: a fresh Kelpmouth v Gullstone match on a chosen ground and
// weather, a runner that steps it with the game's own code until a test passes (stopping on the half
// time whistle only if the test wants it), and a camera settled on the ball.
import { createMatchState } from '../match/match-state.js';
import { stepMatch, startSecondHalf } from '../match/match-step.js';
import { lineUpForKickoff } from '../pitch/restart-rules.js';
import { clubById } from '../teams/clubs.js';
import { stadiumById, weatherById } from '../stadiums/stadium-list.js';

export const STEP = 1 / 60;

export function freshMatch(seed, weather = 'clear', ground = 'loom') {
  const state = createMatchState({ home: clubById('kel'), away: clubById('gul'), stadium: stadiumById(ground), weather: weatherById(weather), seed, halfRealSeconds: 150, humanSide: -1 });
  lineUpForKickoff(state, 0);
  return state;
}

export function runUntil(state, cam, test, maxSeconds) {
  for (let i = 0; i < maxSeconds * 60; i++) {
    stepMatch(state, STEP, null, []);
    cam.x += (Math.max(31, Math.min(74, state.ball.x)) - cam.x) * 0.05;
    if (test(state)) return true;
    if (state.phase === 'halftime') startSecondHalf(state);
  }
  return false;
}

export function settleCamera(cam, x) {
  cam.x = Math.max(31, Math.min(74, x));
}


/** Plays a match through to the final whistle (both halves) at a coarser step. */
export function playToFullTime(state, step = 1 / 30) {
  for (let i = 0; i < 400 / step && state.phase !== 'fulltime'; i++) {
    stepMatch(state, step, null, []);
    if (state.phase === 'halftime') startSecondHalf(state);
  }
}

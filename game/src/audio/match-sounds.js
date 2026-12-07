// The match's sound desk: opens audio on the first key or click, plays the queue of sounds the match
// pushed this tick from the palette, and keeps the crowd bed in step with the roar (and whistling a
// side that wastes time late on). Every sound is made with Web Audio, no files.
import { openContext, isMuted, setMuted } from './audio-context.js';
import { startCrowdBed, setCrowdBed } from './crowd-bed.js';
import { SOUNDS } from './sound-palette.js';
import { isWasting } from '../ai/time-wasting.js';

export function unlockAudio() {
  if (!openContext()) return;
  startCrowdBed();
}

export function toggleMute() {
  return setMuted(!isMuted());
}

/** Plays and empties the match's sound queue, and sets the crowd bed to the roar. */
export function flushSounds(state) {
  for (const s of state.sounds) SOUNDS[s.name]?.(s.strength);
  state.sounds.length = 0;
  const joy = Math.max(state.crowd.joy[0], state.crowd.joy[1]);
  const wasting = isWasting(state, 0) || isWasting(state, 1);
  setCrowdBed(state.crowd.roar, joy, wasting ? 0.6 : 0);
}

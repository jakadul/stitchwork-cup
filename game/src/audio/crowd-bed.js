// The crowd bed: two seconds of brown-ish noise looped through a band-pass filter. Its loudness and
// brightness follow the roar and the joy of a goal; when a leading side wastes time late on, a
// higher, thinner band of whistling rides on top.
import { context, isMuted } from './audio-context.js';

const bed = { gain: null, filter: null, whistle: null };

function noiseLoop(ac) {
  const len = ac.sampleRate * 2;
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    last = last * 0.97 + (Math.random() * 2 - 1) * 0.03;
    data[i] = last * 6;
  }
  const src = ac.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  return src;
}

/** Starts the bed once the audio context is open. */
export function startCrowdBed() {
  const ac = context();
  if (!ac || bed.gain) return;
  const src = noiseLoop(ac);
  bed.filter = ac.createBiquadFilter();
  bed.filter.type = 'bandpass';
  bed.filter.frequency.value = 500;
  bed.filter.Q.value = 0.6;
  bed.gain = ac.createGain();
  bed.gain.gain.value = 0;
  src.connect(bed.filter).connect(bed.gain).connect(ac.destination);
  src.start();
  const hiss = noiseLoop(ac);
  const hf = ac.createBiquadFilter();
  hf.type = 'bandpass';
  hf.frequency.value = 2600;
  hf.Q.value = 4;
  bed.whistle = ac.createGain();
  bed.whistle.gain.value = 0;
  hiss.connect(hf).connect(bed.whistle).connect(ac.destination);
  hiss.start();
}

/** Sets the bed to the crowd: roar, joy and (0..1) how much they are whistling at time-wasting. */
export function setCrowdBed(roar, joy, whistling = 0) {
  if (!bed.gain) return;
  if (isMuted()) {
    bed.gain.gain.value = 0;
    bed.whistle.gain.value = 0;
    return;
  }
  bed.gain.gain.value = 0.05 + roar * 0.18 + joy * 0.25;
  bed.filter.frequency.value = 380 + roar * 500 + joy * 400;
  bed.whistle.gain.value = whistling * 0.05;
}

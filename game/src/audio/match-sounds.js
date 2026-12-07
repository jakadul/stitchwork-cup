// Every sound is made here with Web Audio, no files: the referee's whistle, the thud of a pass, the crack
// of a shot, a rising chime for each stitch (higher with every knot), a twang when a thread snaps, and a
// crowd bed of filtered noise whose swell follows the roar.

let ac = null;
let crowdGain = null;
let crowdFilter = null;
let muted = false;

export function unlockAudio() {
  if (ac) return;
  try {
    ac = new AudioContext();
  } catch {
    return;
  }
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
  crowdFilter = ac.createBiquadFilter();
  crowdFilter.type = 'bandpass';
  crowdFilter.frequency.value = 500;
  crowdFilter.Q.value = 0.6;
  crowdGain = ac.createGain();
  crowdGain.gain.value = 0;
  src.connect(crowdFilter).connect(crowdGain).connect(ac.destination);
  src.start();
}

export function toggleMute() {
  muted = !muted;
  if (crowdGain) crowdGain.gain.value = 0;
  return muted;
}

function tone(freq, dur, type = 'sine', vol = 0.2, slide = 0) {
  if (!ac || muted) return;
  const t = ac.currentTime;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  o.connect(g).connect(ac.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

const SOUNDS = {
  whistle: () => {
    tone(2350, 0.25, 'square', 0.05);
    tone(2600, 0.25, 'sine', 0.06);
  },
  'whistle-long': () => {
    tone(2350, 0.9, 'square', 0.05);
    tone(2620, 0.9, 'sine', 0.06);
  },
  kick: (k) => tone(120, 0.12, 'sine', 0.25 * k, -60),
  shot: (k) => {
    tone(90, 0.18, 'triangle', 0.35 * k, -50);
    tone(900, 0.05, 'square', 0.04);
  },
  stitch: (n) => tone(520 * Math.pow(1.122, n), 0.18, 'triangle', 0.1),
  snap: () => tone(700, 0.25, 'sawtooth', 0.07, -500),
  tackle: () => tone(160, 0.1, 'square', 0.08, -80),
  bounce: () => tone(200, 0.06, 'sine', 0.06, -80),
  post: () => tone(1250, 0.5, 'triangle', 0.12, -200),
  save: () => tone(240, 0.15, 'sine', 0.15, -120),
  chant: () => {
    for (let i = 0; i < 3; i++) setTimeout(() => {
      tone(196, 0.32, 'sawtooth', 0.025);
      tone(247, 0.32, 'sawtooth', 0.02);
    }, i * 420);
  },
  goal: () => {
    tone(523, 0.3, 'triangle', 0.12);
    setTimeout(() => tone(659, 0.3, 'triangle', 0.12), 120);
    setTimeout(() => tone(784, 0.5, 'triangle', 0.14), 240);
  },
};

/** Plays and empties the match's sound queue, and sets the crowd bed to the roar. */
export function flushSounds(state) {
  for (const s of state.sounds) SOUNDS[s.name]?.(s.strength);
  state.sounds.length = 0;
  if (crowdGain && !muted) {
    const joy = Math.max(state.crowd.joy[0], state.crowd.joy[1]);
    crowdGain.gain.value = 0.05 + state.crowd.roar * 0.18 + joy * 0.25;
    crowdFilter.frequency.value = 380 + state.crowd.roar * 500 + joy * 400;
  }
}

// The game's sounds, each a few tones or a noise burst: the referee's whistle, the thud of a pass, the
// crack of a shot, a rising chime for each stitch (higher with every knot), a twang when a thread
// snaps, the sting of a parry, the whoosh of a feint, the soft scoop of a chip.
import { tone, noiseBurst } from './audio-context.js';

export const SOUNDS = {
  whistle: () => {
    tone(2350, 0.25, 'square', 0.05);
    tone(2600, 0.25, 'sine', 0.06);
  },
  'whistle-long': () => {
    tone(2350, 0.9, 'square', 0.05);
    tone(2620, 0.9, 'sine', 0.06);
  },
  card: () => {
    tone(2350, 0.12, 'square', 0.05);
    setTimeout(() => tone(2350, 0.4, 'square', 0.05), 160);
  },
  kick: (k) => tone(120, 0.12, 'sine', 0.25 * k, -60),
  shot: (k) => {
    tone(90, 0.18, 'triangle', 0.35 * k, -50);
    tone(900, 0.05, 'square', 0.04);
  },
  chip: () => {
    tone(180, 0.1, 'sine', 0.15, 60);
    tone(640, 0.2, 'sine', 0.04, 300);
  },
  stitch: (n) => tone(520 * Math.pow(1.122, n), 0.18, 'triangle', 0.1),
  snap: () => tone(700, 0.25, 'sawtooth', 0.07, -500),
  tackle: () => tone(160, 0.1, 'square', 0.08, -80),
  feint: () => noiseBurst(0.18, 1400, 0.08),
  bounce: () => tone(200, 0.06, 'sine', 0.06, -80),
  post: () => tone(1250, 0.5, 'triangle', 0.12, -200),
  save: () => tone(240, 0.15, 'sine', 0.15, -120),
  parry: () => {
    tone(240, 0.12, 'sine', 0.15, -120);
    noiseBurst(0.1, 2000, 0.06);
  },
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

// The one Web Audio context the game makes (after the first key or click, as browsers require), the mute
// switch, and the small tone voice every sound in the game is built from.

const audio = { ac: null, muted: false };

/** Opens the audio context; returns it, or null where audio is unavailable. */
export function openContext() {
  if (audio.ac) return audio.ac;
  try {
    audio.ac = new AudioContext();
  } catch {
    audio.ac = null;
  }
  return audio.ac;
}

export function context() {
  return audio.ac;
}

export function isMuted() {
  return audio.muted;
}

export function setMuted(on) {
  audio.muted = on;
  return on;
}

/** One enveloped tone: frequency, length, wave, volume and an optional pitch slide. */
export function tone(freq, dur, type = 'sine', vol = 0.2, slide = 0) {
  const ac = audio.ac;
  if (!ac || audio.muted) return;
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

/** A short burst of filtered noise (a whoosh, a scuff, a splash). */
export function noiseBurst(dur, freq, vol = 0.1) {
  const ac = audio.ac;
  if (!ac || audio.muted) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const f = ac.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq;
  const g = ac.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(ac.destination);
  src.start();
}

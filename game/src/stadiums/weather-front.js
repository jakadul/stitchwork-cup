// Weather fronts: some matches change in the second half. Clear skies can cloud over into drizzle, and a
// drizzle can turn into a downpour that floods patches of the pitch. The front is forecast before
// kick-off ("DOWNPOUR FROM 63'"), so a side can bank goals on the quick grass or plan to lift its
// passes over the water once it comes.
import { makeRandom } from '../core/seeded-random.js';
import { weatherById } from './stadium-list.js';
import { layPuddles } from '../pitch/puddles.js';
import { matchMinute, pushTicker } from '../match/match-state.js';
import { emit } from '../match/match-events.js';

const FRONTS = {
  clear: { to: 'drizzle', odds: 0.3 },
  evening: { to: 'drizzle', odds: 0.25 },
  drizzle: { to: 'downpour', odds: 0.6 },
};
const RAMP_MINUTES = 4;

/** Decides before kick-off whether a front comes, which weather it brings and at what minute. */
export function planFront(weather, seed) {
  const plan = FRONTS[weather.id];
  if (!plan) return null;
  const rng = makeRandom(seed * 41 + 17);
  if (rng.next() > plan.odds) return null;
  return { from: weather.id, to: plan.to, minute: rng.int(50, 80), progress: 0, arrived: false };
}

function mix(a, b, k) {
  return a + (b - a) * k;
}

/** Moves the front on: from its minute the rain thickens over four match minutes and puddles spread. */
export function stepFront(state, dt) {
  const front = state.front;
  if (!front || front.progress >= 1 || matchMinute(state) < front.minute) return;
  if (!front.arrived) {
    front.arrived = true;
    if (front.to === 'downpour' && !(state.puddles ?? []).length) {
      state.puddles = layPuddles(weatherById('downpour'), state.seed).map((p) => ({ ...p, grow: 0 }));
    }
    const label = weatherById(front.to).label.split(' ·')[0];
    pushTicker(state, `${label} ARRIVES · ${front.to === 'downpour' ? 'WATER WILL STAND: LIFT YOUR PASSES' : 'THE GRASS QUICKENS'}`);
    emit(state, 'weather', { to: front.to });
  }
  front.progress = Math.min(1, front.progress + (dt * state.clockRate) / (RAMP_MINUTES * 60));
  const a = weatherById(front.from);
  const b = weatherById(front.to);
  const k = front.progress;
  state.weather = { ...b, rain: mix(a.rain, b.rain, k), dusk: mix(a.dusk, b.dusk, k), wet: k > 0.4 ? b.wet : a.wet, label: k > 0.5 ? b.label : a.label, id: k > 0.5 ? b.id : a.id };
  for (const p of state.puddles ?? []) if (p.grow !== undefined) p.grow = k;
}

/** The forecast line before the front arrives, or null. */
export function forecastText(state) {
  const front = state.front;
  if (!front || front.arrived || matchMinute(state) >= front.minute) return null;
  return `${weatherById(front.to).label.split(' ·')[0]} FROM ${front.minute}'`;
}

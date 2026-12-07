// The match clock: 45 minutes a half, run fast (a half takes a couple of real minutes), a little
// stoppage time added for goals, then the half-time and full-time whistles.
import { HALF_GAME_SECONDS, playSound } from './match-state.js';

/** Advances the clock while the ball is in play. Returns 'halftime' or 'fulltime' when a whistle blows. */
export function tickClock(state, dt) {
  if (state.phase !== 'play' && state.phase !== 'dead') return null;
  state.clock += dt * state.clockRate;
  const stoppage = (state.stoppage ?? 0) * 60;
  if (state.clock >= HALF_GAME_SECONDS + stoppage && state.ball.owner === null || state.clock >= HALF_GAME_SECONDS + stoppage + 90) {
    playSound(state, 'whistle-long');
    return state.half === 1 ? 'halftime' : 'fulltime';
  }
  return null;
}

/** mm:ss as a scoreboard shows it, counting on from 45:00 in the second half. */
export function clockText(state) {
  const total = Math.floor(state.clock) + (state.half === 2 ? HALF_GAME_SECONDS : 0);
  const capped = Math.min(total, state.half === 1 ? HALF_GAME_SECONDS : 2 * HALF_GAME_SECONDS);
  const m = Math.floor(capped / 60);
  const s = capped % 60;
  const extra = total - capped;
  const base = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return extra > 0 ? `${base} +${Math.ceil(extra / 60)}` : base;
}

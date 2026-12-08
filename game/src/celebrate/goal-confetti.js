// Goal confetti and stadium sparks: when the ball crosses the line, ribbons in the scoring club's
// colours and golden thread sparks erupt around the goalmouth and flutter down through the floodlights.
import { PITCH, GOAL_LOW_Y, GOAL_HIGH_Y } from '../pitch/pitch-geometry.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';

const CONFETTI_COUNT = 84;

/** Spawns a burst of celebratory ribbons and golden sparks at the scoring end. */
export function spawnGoalConfetti(state, endX, side) {
  const team = state.teams[side];
  const palette = [team.kit.shirt, team.kit.trim, THREAD_COLOURS[side], '#ffffff', '#ffd23a'];
  const dir = endX === 0 ? 1 : -1;
  state.confetti = [];
  for (let i = 0; i < CONFETTI_COUNT; i++) {
    const spreadY = (state.rng.next() - 0.5) * (GOAL_HIGH_Y - GOAL_LOW_Y + 14);
    const fromStand = i % 3 === 0;
    const x = fromStand ? endX - dir * (2 + state.rng.next() * 7) : endX + dir * (state.rng.next() * 4.5);
    const y = PITCH.centreSpot.y + spreadY;
    const z = fromStand ? 3.2 + state.rng.next() * 5.2 : 1.0 + state.rng.next() * 3.0;
    state.confetti.push({
      x,
      y,
      z,
      vx: dir * (1.2 + state.rng.next() * 4.8) + (state.rng.next() - 0.5) * 3.0,
      vy: (state.rng.next() - 0.5) * 5.2,
      vz: 2.2 + state.rng.next() * 4.8,
      spin: state.rng.next() * 6.28,
      spinRate: (state.rng.next() - 0.5) * 14,
      color: palette[i % palette.length],
      size: 0.24 + state.rng.next() * 0.22,
      spark: i % 5 === 0,
      age: 0,
    });
  }
}

/** Steps active confetti ribbons with light gravity and flutter drag. */
export function stepGoalConfetti(state, dt) {
  const list = state.confetti;
  if (!list || !list.length) return;
  for (let i = list.length - 1; i >= 0; i--) {
    const c = list[i];
    c.age += dt;
    if (c.age > 4.2) {
      list.splice(i, 1);
      continue;
    }
    c.vz -= 4.4 * dt;
    c.vx *= Math.max(0, 1 - dt * 1.15);
    c.vy *= Math.max(0, 1 - dt * 1.15);
    c.x += (c.vx + Math.sin(c.spin) * 0.6) * dt;
    c.y += (c.vy + Math.cos(c.spin) * 0.5) * dt;
    c.z = Math.max(0.05, c.z + c.vz * dt);
    if (c.z <= 0.06) {
      c.vx *= 0.5;
      c.vy *= 0.5;
      c.vz = 0;
    }
    c.spin += c.spinRate * dt;
  }
}

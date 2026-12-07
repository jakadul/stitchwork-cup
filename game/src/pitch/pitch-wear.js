// Pitch wear: every second the grass under each sprinting player wears a little, collected in a coarse
// grid. Wet weather wears it three times as fast. The renderer reads the worn cells as patches.
export { PITCH } from './pitch-geometry.js';

const CELL = 5;
const COLS = 21;
const ROWS = 14;

export function createWear() {
  return { cells: new Float32Array(COLS * ROWS), tick: 0 };
}

/** Called every tick; samples once a second. */
export function wearPitch(state, dt) {
  const wear = state.wear ?? (state.wear = createWear());
  wear.tick += dt;
  if (wear.tick < 1) return;
  wear.tick = 0;
  const rate = state.weather.wet ? 0.03 : 0.01;
  for (const p of state.players) {
    if (!p.sprinting && !p.hasBall) continue;
    const cx = Math.max(0, Math.min(COLS - 1, Math.floor(p.x / CELL)));
    const cy = Math.max(0, Math.min(ROWS - 1, Math.floor(p.y / CELL)));
    const i = cy * COLS + cx;
    wear.cells[i] = Math.min(1, wear.cells[i] + rate);
  }
}

/** The worn cells as circles in pitch metres. */
export function matchSpots(wear) {
  const spots = [];
  for (let cy = 0; cy < ROWS; cy++) {
    for (let cx = 0; cx < COLS; cx++) {
      const amount = wear.cells[cy * COLS + cx];
      if (amount > 0) spots.push({ x: cx * CELL + CELL / 2, y: cy * CELL + CELL / 2, r: CELL * 0.55, amount });
    }
  }
  return spots;
}

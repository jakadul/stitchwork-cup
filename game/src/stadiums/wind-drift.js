// Wind: each ground has a prevailing wind that grows with the weather. It only moves a ball in the air,
// so a lofted pass or a rising loaded shot drifts, while a pass along the grass does not.
const BASE = { loom: 1.5, saltyard: 5.5, kiln: 2, bobbin: 2.5, heron: 4, anvil: 1.5, dunes: 6, copper: 2 };
const WEATHER_GAIN = { clear: 0.7, evening: 0.8, drizzle: 1.2, downpour: 1.6 };

/** Builds the match wind: a direction (radians on the pitch) and a strength in m/s. */
export function createWind(stadium, weather, rng) {
  const base = BASE[stadium.id] ?? 2.5;
  const gain = WEATHER_GAIN[weather.id] ?? 1;
  const strength = Math.round((base * gain + rng.range(-0.8, 0.8)) * 10) / 10;
  return { angle: rng.range(0, Math.PI * 2), strength: Math.max(0, strength) };
}

/** Pushes an airborne ball along the wind. */
export function applyWind(ball, wind, dt) {
  if (!wind || ball.owner || ball.z < 0.6) return;
  const k = 0.06 * wind.strength * dt;
  ball.vx += Math.cos(wind.angle) * k * 4;
  ball.vy += Math.sin(wind.angle) * k * 4;
}

/** An arrow and the speed for the HUD, e.g. "WIND 4.5 m/s". */
export function windLabel(wind) {
  return wind ? `WIND ${wind.strength.toFixed(1)} M/S` : '';
}

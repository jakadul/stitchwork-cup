// How much a thread loads the shot. No stitches: a soft side-foot that a keeper gathers.
// Each stitch adds pace, lift and aim, so five or six stitches turn the same swing into a rising rocket.

const LOADS = [
  { speed: 15, lift: 1.2, spread: 0.2, label: 'UNLOADED', mult: 1.0 },
  { speed: 18, lift: 2.0, spread: 0.16, label: 'x1.2', mult: 1.2 },
  { speed: 21, lift: 2.8, spread: 0.13, label: 'x1.4', mult: 1.4 },
  { speed: 24, lift: 3.6, spread: 0.1, label: 'x1.6', mult: 1.6 },
  { speed: 27, lift: 4.3, spread: 0.075, label: 'x1.8', mult: 1.8 },
  { speed: 30, lift: 5.0, spread: 0.05, label: 'x2.0', mult: 2.0 },
  { speed: 33, lift: 5.6, spread: 0.035, label: 'x2.2 ROCKET', mult: 2.2 },
];

/** The shot a given number of stitches buys: ball speed (m/s), lift (m/s up), aim spread (radians). */
export function shotLoad(stitches) {
  return LOADS[Math.max(0, Math.min(LOADS.length - 1, stitches | 0))];
}

/** Keeper's chance to hold a shot of this load from this distance (a loaded shot beats the keeper). */
export function keeperHoldChance(stitches, distance) {
  const load = shotLoad(stitches);
  const base = 0.92 - (load.speed - 15) * 0.028;
  return Math.max(0.08, Math.min(0.95, base + (distance - 14) * 0.012));
}

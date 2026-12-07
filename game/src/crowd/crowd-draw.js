// Thousands of supporters as painted dots in the stands. They sway with the roar, rise in a wave when a
// home thread runs long, and the scoring end leaps with scarves up when the ball crosses the line.
import { project } from '../view/broadcast-camera.js';
import { PITCH } from '../pitch/pitch-geometry.js';
import { makeRandom } from '../core/seeded-random.js';

let seatCache = null;

function buildSeats(home, away, seed) {
  const rng = makeRandom(seed);
  const seats = [];
  const shirtPool = (club) => [club.shirt, club.shirt, club.shirt, club.trim, club.shorts];
  const misc = ['#f2efe6', '#2b2b33', '#8a8f99', '#c9b28a', '#3d5a80'];
  // Main stand: 14 rows climbing away from the far touchline.
  for (let r = 0; r < 14; r++) {
    const y = 75.2 + r * 2.0;
    const z = (y - 74) * 0.867 + 0.5;
    for (let x = -38; x < PITCH.length + 38; x += 0.95) {
      const u = (x + 38) / (PITCH.length + 76);
      const awayEnd = u > 0.8;
      const club = awayEnd ? away : home;
      if (rng.chance(0.06)) continue;
      const color = rng.chance(0.78) ? rng.pick(shirtPool(club)) : rng.pick(misc);
      seats.push({ x: x + rng.range(-0.25, 0.25), y, z, u, side: awayEnd ? 1 : 0, color, phase: rng.range(0, 6.28), skin: rng.pick(['#f1c9a5', '#c68642', '#8d5524', '#e0ac69']) });
    }
  }
  // End stands: 7 rows each, behind the goals.
  for (const end of [0, 1]) {
    for (let r = 0; r < 7; r++) {
      const off = 7.5 + r * 2.4;
      const x = end === 0 ? -off : PITCH.length + off;
      const z = r * 1.6 + 0.6;
      for (let y = -4; y < 73; y += 1.0) {
        const club = end === 1 ? away : home;
        const color = rng.chance(0.75) ? rng.pick(shirtPool(club)) : rng.pick(misc);
        seats.push({ x, y, z, u: end, side: end, color, phase: rng.range(0, 6.28), skin: '#e0ac69', endStand: true });
      }
    }
  }
  return seats;
}

/** Draws the crowd; call after the stands and before the pitch. */
export function drawCrowd(ctx, cam, state) {
  const home = state.teams[0].kit;
  const away = state.teams[1].kit;
  const key = `${home.id}-${away.id}-${state.seed}`;
  if (!seatCache || seatCache.key !== key) seatCache = { key, seats: buildSeats(home, away, state.seed) };
  const c = state.crowd;
  const t = state.t + (state.shotTime ?? 0);
  for (const seat of seatCache.seats) {
    const joy = c.joy[seat.side];
    const wave = c.wave > 0 && !seat.endStand ? Math.max(0, 1 - Math.abs(seat.u - c.wave) * 14) : 0;
    const bob = Math.sin(t * (6 + c.roar * 6) + seat.phase) * (0.08 + c.roar * 0.22);
    const lift = Math.max(0, bob) + joy * (0.55 + 0.45 * Math.abs(Math.sin(t * 9 + seat.phase))) + wave * 0.8 - c.groan * 0.15;
    const p = project(cam, seat.x, seat.y, seat.z + lift);
    if (p.x < -10 || p.x > 1034 || p.y < -10 || p.y > 660) continue;
    const r = Math.max(1.3, p.s * 0.36);
    ctx.fillStyle = seat.color;
    ctx.fillRect(p.x - r, p.y - r * 0.6, r * 2, r * 1.9);
    ctx.fillStyle = seat.skin;
    ctx.fillRect(p.x - r * 0.55, p.y - r * 1.5, r * 1.1, r * 0.95);
    if (joy > 0.3 || wave > 0.5) {
      ctx.fillStyle = seat.color;
      ctx.fillRect(p.x - r * 1.2, p.y - r * 3.2, r * 0.6, r * 1.8);
      ctx.fillRect(p.x + r * 0.6, p.y - r * 3.2, r * 0.6, r * 1.8);
    }
  }
}

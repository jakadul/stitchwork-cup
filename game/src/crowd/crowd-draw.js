// Thousands of supporters filling all three tiered stands of the bowl. They sway with the roar,
// rise in a wave on long threads, and erupt with raised scarves and stadium flares when a goal
// crosses the line.
import { project } from '../view/broadcast-camera.js';
import { PITCH } from '../pitch/pitch-geometry.js';
import { makeRandom } from '../core/seeded-random.js';

let seatCache = null;

function buildSeats(home, away, seed) {
  const rng = makeRandom(seed);
  const seats = [];
  const shirtPool = (club) => [club.shirt, club.shirt, club.shirt, club.trim, '#ffffff', club.shorts];
  const misc = ['#f4f0e6', '#2b3040', '#8d96a8', '#d4bb8a', '#3d5a80'];
  const skins = ['#f1c9a5', '#c68642', '#8d5524', '#e0ac69'];
  // Far main stand: lower tier (8 rows) + upper tier (7 rows).
  for (let r = 0; r < 15; r++) {
    const upper = r >= 8;
    const y = upper ? 92.4 + (r - 8) * 2.15 : 73.6 + r * 2.0;
    const z = upper ? 16.4 + (r - 8) * 1.72 : 2.1 + r * 1.48;
    for (let x = -34; x < PITCH.length + 34; x += 0.96) {
      const u = (x + 34) / (PITCH.length + 68);
      const awayEnd = u > 0.74;
      const club = awayEnd ? away : home;
      if (rng.chance(0.05)) continue;
      const color = rng.chance(0.82) ? rng.pick(shirtPool(club)) : rng.pick(misc);
      seats.push({ x: x + rng.range(-0.22, 0.22), y, z, u, side: awayEnd ? 1 : 0, color, phase: rng.range(0, 6.28), skin: rng.pick(skins), flare: rng.chance(0.014) });
    }
  }
  // Angled left & right end stands: 11 tiered rows wrapping cleanly behind both goals.
  for (const end of [0, 1]) {
    for (let r = 0; r < 11; r++) {
      const upper = r >= 6;
      const off = upper ? 19.2 + (r - 6) * 2.1 : 7.0 + r * 1.85;
      const x = end === 0 ? -off : PITCH.length + off;
      const z = upper ? 14.1 + (r - 6) * 1.92 : 2.1 + r * 1.65;
      const club = end === 1 ? away : home;
      for (let y = -6; y < 74; y += 1.05) {
        if (rng.chance(0.05)) continue;
        const color = rng.chance(0.82) ? rng.pick(shirtPool(club)) : rng.pick(misc);
        seats.push({ x: x + rng.range(-0.2, 0.2), y, z, u: end, side: end, color, phase: rng.range(0, 6.28), skin: rng.pick(skins), endStand: true, flare: rng.chance(0.022) });
      }
    }
  }
  return seats;
}

/** Draws the three-sided crowd and celebratory stadium flares on goals. */
export function drawCrowd(ctx, cam, state) {
  const home = state.teams[0].kit;
  const away = state.teams[1].kit;
  const key = `${home.id}-${away.id}-${state.seed}`;
  if (!seatCache || seatCache.key !== key) seatCache = { key, seats: buildSeats(home, away, state.seed) };
  const c = state.crowd;
  const t = state.t + (state.shotTime ?? 0);
  const flares = [];
  for (const seat of seatCache.seats) {
    const joy = c.joy[seat.side];
    const wave = c.wave > 0 && !seat.endStand ? Math.max(0, 1 - Math.abs(seat.u - c.wave) * 14) : 0;
    const bob = Math.sin(t * (6 + c.roar * 6) + seat.phase) * (0.08 + c.roar * 0.24);
    const lift = Math.max(0, bob) + joy * (0.65 + 0.5 * Math.abs(Math.sin(t * 9 + seat.phase))) + wave * 0.85 - c.groan * 0.15;
    const p = project(cam, seat.x, seat.y, seat.z + lift);
    if (p.x < -12 || p.x > 1036 || p.y < -12 || p.y > 650) continue;
    const r = Math.max(1.5, p.s * 0.39);
    // A supporter: rounded shoulders in club colours and a round head, so the stands read as people.
    ctx.fillStyle = seat.color;
    ctx.beginPath();
    ctx.roundRect(p.x - r, p.y - r * 0.6, r * 2, r * 1.95, r * 0.7);
    ctx.fill();
    ctx.fillStyle = seat.skin;
    ctx.beginPath();
    ctx.arc(p.x, p.y - r * 1.02, r * 0.56, 0, Math.PI * 2);
    ctx.fill();
    if (joy > 0.28 || wave > 0.45) {
      ctx.fillStyle = seat.color;
      ctx.fillRect(p.x - r * 1.25, p.y - r * 3.3, r * 0.65, r * 1.9);
      ctx.fillRect(p.x + r * 0.6, p.y - r * 3.3, r * 0.65, r * 1.9);
      if (joy > 0.45 && seat.flare) flares.push({ x: p.x, y: p.y - r * 2.4, color: seat.side === 0 ? '#ff5938' : '#5ac8ff', r: r * 5.2, phase: seat.phase });
    }
  }
  if (flares.length) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const f of flares) {
      const pulse = 0.82 + 0.18 * Math.sin(t * 14 + f.phase);
      const g = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, f.r * pulse);
      g.addColorStop(0, 'rgba(255,255,235,0.92)');
      g.addColorStop(0.35, f.color);
      g.addColorStop(1, 'rgba(255,90,40,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r * pulse, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

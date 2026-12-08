// Running: each player eases toward the spot his brain (or the player's keys) chose, at a top speed
// set by his pace and breath, slowing to arrive. Sprinting spends breath; morale changes the refill.
import { updateBreath, topSpeed } from '../breath/breath-bank.js';
import { clampToPitch } from '../pitch/pitch-geometry.js';
import { tickFeint } from '../control/feint-dodge.js';
import { tickSlide } from '../press/slide-tackle.js';

const ACCEL = 16;

export function movePlayer(p, dt, frac, human, refill = 1) {
  p.stun = Math.max(0, p.stun - dt);
  p.kickCooldown = Math.max(0, p.kickCooldown - dt);
  p.tackleCooldown = Math.max(0, p.tackleCooldown - dt);
  if (p.dive > 0) p.dive = Math.max(0, p.dive - dt);
  tickFeint(p, dt);
  tickSlide(p, dt);
  if (p.sliding > 0) {
    const drag = Math.max(0, 1 - dt * 2.8);
    p.vx *= drag;
    p.vy *= drag;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    clampToPitch(p, -1.5);
    updateBreath(p, false, dt, frac, refill);
    return;
  }
  const g = p.goal ?? { x: p.x, y: p.y, sprint: false };
  let dx = g.x - p.x;
  let dy = g.y - p.y;
  const d = Math.hypot(dx, dy);
  const sprint = g.sprint && d > 1.2;
  p.sprinting = sprint && p.breath > 0.02;
  const top = p.stun > 0 ? 0.6 : topSpeed(p, sprint);
  // Arrive: slow down inside the last couple of metres (not for the human, who stops on key release).
  const want = d < 0.15 ? 0 : human ? top : Math.min(top, d * 2.2);
  const tvx = d > 0 ? (dx / d) * want : 0;
  const tvy = d > 0 ? (dy / d) * want : 0;
  const k = Math.min(1, ACCEL * dt / Math.max(1, top));
  p.vx += (tvx - p.vx) * k * 2;
  p.vy += (tvy - p.vy) * k * 2;
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  clampToPitch(p, -1.5);
  const sp = Math.hypot(p.vx, p.vy);
  if (sp > 0.4 && !p.hasBall) p.facing = Math.atan2(p.vy, p.vx);
  else if (sp > 0.4 && p.hasBall && !human) p.facing = Math.atan2(p.vy, p.vx);
  p.stride = (p.stride ?? 0) + sp * dt * 1.6;
  updateBreath(p, p.sprinting, dt, frac, refill);
  if (p.sprinting) p.sprintTime = (p.sprintTime ?? 0) + dt;
}

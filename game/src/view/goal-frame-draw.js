// Goals: white posts and crossbar, a sloping net with a mesh, and a ripple that bulges the net where a
// goal hit it.
import { project } from './broadcast-camera.js';
import { PITCH, GOAL_LOW_Y, GOAL_HIGH_Y } from '../pitch/pitch-geometry.js';

function netPoint(gx, dir, y, z, bulge) {
  const depthAtZ = PITCH.goalDepth - (z / PITCH.goalHeight) * 0.8;
  return [gx - dir * (depthAtZ + bulge), y, z];
}

/** Draws one goal; `ripple` = {y, z, age} of the last goal into it, or null. */
export function drawGoal(ctx, cam, gx, ripple) {
  const dir = gx === 0 ? 1 : -1;
  const H = PITCH.goalHeight;
  const bulgeAt = (y, z) => {
    if (!ripple || ripple.age > 1.6) return 0;
    const d = Math.hypot(y - ripple.y, z - ripple.z);
    return Math.max(0, 1 - d / 2.2) * 0.9 * Math.sin(ripple.age * 9) * Math.exp(-ripple.age * 2);
  };
  const P = (pt) => project(cam, pt[0], pt[1], pt[2]);
  // Grounded 3D interior goal shadow so both goals pop cleanly out of the turf.
  const g0 = P([gx, GOAL_LOW_Y, 0]);
  const g1 = P([gx, GOAL_HIGH_Y, 0]);
  const g2 = P([gx - dir * PITCH.goalDepth, GOAL_HIGH_Y, 0]);
  const g3 = P([gx - dir * PITCH.goalDepth, GOAL_LOW_Y, 0]);
  ctx.fillStyle = 'rgba(6,18,12,0.34)';
  ctx.beginPath();
  ctx.moveTo(g0.x, g0.y);
  ctx.lineTo(g1.x, g1.y);
  ctx.lineTo(g2.x, g2.y);
  ctx.lineTo(g3.x, g3.y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(242,248,255,0.62)';
  ctx.lineWidth = 1;
  // Back mesh: vertical strands.
  for (let y = GOAL_LOW_Y; y <= GOAL_HIGH_Y + 0.01; y += 0.46) {
    ctx.beginPath();
    for (let z = 0; z <= H + 0.01; z += 0.3) {
      const p = P(netPoint(gx, dir, y, z, bulgeAt(y, z)));
      if (z === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }
  // Back mesh: horizontal strands.
  for (let z = 0; z <= H + 0.01; z += 0.35) {
    ctx.beginPath();
    for (let y = GOAL_LOW_Y; y <= GOAL_HIGH_Y + 0.01; y += 0.4) {
      const p = P(netPoint(gx, dir, y, z, bulgeAt(y, z)));
      if (y === GOAL_LOW_Y) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }
  // Side nets and roof.
  for (const y of [GOAL_LOW_Y, GOAL_HIGH_Y]) {
    for (let k = 0; k <= 4; k++) {
      const f = k / 4;
      const a = P([gx - dir * f * PITCH.goalDepth, y, 0]);
      const b = P([gx - dir * f * (PITCH.goalDepth - 0.8), y, H]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
  }
  for (let y = GOAL_LOW_Y; y <= GOAL_HIGH_Y + 0.01; y += 0.9) {
    const a = P([gx, y, H]);
    const b = P(netPoint(gx, dir, y, H, 0));
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  // Frame.
  const lb = P([gx, GOAL_LOW_Y, 0]);
  const lt = P([gx, GOAL_LOW_Y, H]);
  const hb = P([gx, GOAL_HIGH_Y, 0]);
  const ht = P([gx, GOAL_HIGH_Y, H]);
  ctx.strokeStyle = '#ffffff';
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(2.5, lb.s * 0.14);
  ctx.beginPath();
  ctx.moveTo(lb.x, lb.y);
  ctx.lineTo(lt.x, lt.y);
  ctx.lineTo(ht.x, ht.y);
  ctx.lineTo(hb.x, hb.y);
  ctx.stroke();
  ctx.lineCap = 'butt';
}

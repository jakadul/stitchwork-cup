// The mouse on the pitch: a ring where the cursor points, and, while the player has the ball, the lane
// to the teammate a click would find, green when it is open and red when an opponent shadows it.
import { project } from './broadcast-camera.js';
import { laneShadow } from '../press/pass-lane-shadow.js';
import { mateNearestAim } from '../control/human-control.js';

export function drawAim(ctx, cam, state) {
  const a = project(cam, state.aim.x, state.aim.y, 0);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.88)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(a.x, a.y, a.s * 0.72, a.s * 0.32, 0, 0, Math.PI * 2);
  ctx.stroke();
  const p = state.selected;
  if (!p || state.ball.owner !== p) {
    ctx.restore();
    return;
  }
  const mate = mateNearestAim(state, p);
  const from = project(cam, p.x, p.y, 0.06);
  if (mate) {
    const shadow = laneShadow(p, mate, state.teams[1 - p.side].players);
    const to = project(cam, mate.x, mate.y, 0.06);
    const col = shadow > 0.45 ? 'rgba(255,95,85,0.92)' : 'rgba(110,255,155,0.95)';
    ctx.strokeStyle = col;
    ctx.lineWidth = 3;
    ctx.setLineDash([9, 6]);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.ellipse(to.x, to.y, to.s * 0.78, to.s * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Crisp directional chevron near target teammate so player-aimed pass reads instantly.
    const ang = Math.atan2(to.y - from.y, to.x - from.x);
    const ax = to.x - Math.cos(ang) * 14;
    const ay = to.y - Math.sin(ang) * 14;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(ax + Math.cos(ang) * 8, ay + Math.sin(ang) * 8);
    ctx.lineTo(ax + Math.cos(ang + 2.45) * 7, ay + Math.sin(ang + 2.45) * 7);
    ctx.lineTo(ax + Math.cos(ang - 2.45) * 7, ay + Math.sin(ang - 2.45) * 7);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** The ring under the player the human controls. */
export function drawSelectedRing(ctx, cam, p, color) {
  const f = project(cam, p.x, p.y, 0);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(f.x, f.y, f.s * 0.75, f.s * 0.3, 0, 0, Math.PI * 2);
  ctx.stroke();
}

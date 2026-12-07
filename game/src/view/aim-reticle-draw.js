// The mouse on the pitch: a ring where the cursor points, and, while the player has the ball, the lane
// to the teammate a click would find, green when it is open and red when an opponent shadows it.
import { project } from './broadcast-camera.js';
import { laneShadow } from '../press/pass-lane-shadow.js';
import { mateNearestAim } from '../control/human-control.js';

export function drawAim(ctx, cam, state) {
  const a = project(cam, state.aim.x, state.aim.y, 0);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(a.x, a.y, a.s * 0.8, a.s * 0.35, 0, 0, Math.PI * 2);
  ctx.stroke();
  const p = state.selected;
  if (!p || state.ball.owner !== p) return;
  const mate = mateNearestAim(state, p);
  if (!mate) return;
  const shadow = laneShadow(p, mate, state.teams[1 - p.side].players);
  const from = project(cam, p.x, p.y, 0.05);
  const to = project(cam, mate.x, mate.y, 0.05);
  ctx.strokeStyle = shadow > 0.45 ? 'rgba(255,77,77,0.9)' : 'rgba(120,255,150,0.9)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([10, 7]);
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.ellipse(to.x, to.y, to.s * 0.7, to.s * 0.3, 0, 0, Math.PI * 2);
  ctx.stroke();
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

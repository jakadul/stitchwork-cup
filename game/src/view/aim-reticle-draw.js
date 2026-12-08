// The mouse on the pitch: a ring where the cursor points, a bold directional pass arrow to the
// aimed teammate, and a crisp live pass-quality pill showing pass type, travel distance & openness.
import { project } from './broadcast-camera.js';
import { laneShadow } from '../press/pass-lane-shadow.js';
import { mateNearestAim } from '../control/human-control.js';
import { previewStitchLink } from '../thread/stitch-links.js';
import { stitchWeight } from '../thread/gap-stitch.js';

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
    const col = shadow > 0.45 ? 'rgba(255,95,85,0.94)' : 'rgba(255,214,68,0.96)';
    ctx.strokeStyle = col;
    ctx.lineWidth = 4.2;
    ctx.setLineDash([10, 6]);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.ellipse(to.x, to.y, Math.max(10, to.s * 0.95), Math.max(5, to.s * 0.42), 0, 0, Math.PI * 2);
    ctx.stroke();
    // Bold directional pass arrowhead so controllable play reads immediately.
    const ang = Math.atan2(to.y - from.y, to.x - from.x);
    const ax = to.x - Math.cos(ang) * 16;
    const ay = to.y - Math.sin(ang) * 16;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(ax + Math.cos(ang) * 11, ay + Math.sin(ang) * 11);
    ctx.lineTo(ax + Math.cos(ang + 2.4) * 9, ay + Math.sin(ang + 2.4) * 9);
    ctx.lineTo(ax + Math.cos(ang - 2.4) * 9, ay + Math.sin(ang - 2.4) * 9);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** Draws the live pass-quality pill ABOVE all players so no sprite ever obscures the text. */
export function drawAimPill(ctx, cam, state) {
  const p = state.selected;
  if (!p || state.ball.owner !== p) return;
  const mate = mateNearestAim(state, p);
  if (!mate) return;
  const distM = Math.round(Math.hypot(mate.x - p.x, mate.y - p.y));
  if (distM < 10) return;
  const from = project(cam, p.x, p.y, 0.06);
  const to = project(cam, mate.x, mate.y, 0.06);
  const shadow = laneShadow(p, mate, state.teams[1 - p.side].players);
  const openPct = Math.round(Math.max(18, Math.min(99, (1 - shadow) * 100)));
  const link = previewStitchLink(state, p, mate);
  const sew = stitchWeight(state, link, p.side);
  const kind = link.id === 'PASS' ? 'PASS' : `${link.label} PASS`;
  const gapTag = sew > 1 ? ' · +2 STITCHES' : '';
  const tag = `${kind} · TRAVELS ${distM} m · ${openPct}% OPEN${gapTag}`;
  ctx.save();
  ctx.font = '900 11px "Trebuchet MS", sans-serif';
  const tw = ctx.measureText(tag).width + 16;
  const mx = Math.max(16, Math.min(1008 - tw, (from.x + to.x) / 2 - tw / 2));
  const my = Math.max(122, Math.min(446, Math.min(from.y, to.y) - 52));
  ctx.fillStyle = shadow > 0.45 ? 'rgba(180,40,36,0.95)' : 'rgba(26,122,56,0.96)';
  ctx.beginPath();
  ctx.roundRect(mx, my, tw, 21, 4);
  ctx.fill();
  ctx.strokeStyle = sew > 1 ? '#ffd23a' : 'rgba(255,255,255,0.78)';
  ctx.lineWidth = sew > 1 ? 1.8 : 1.3;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tag, mx + tw / 2, my + 10.8);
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

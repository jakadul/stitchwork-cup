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
    const col = shadow > 0.45 ? 'rgba(255,95,85,0.96)' : 'rgba(255,222,72,0.98)';
    ctx.strokeStyle = col;
    ctx.lineWidth = 5.0;
    ctx.setLineDash([11, 6]);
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
  ctx.font = '900 13px "Trebuchet MS", sans-serif';
  const tw = ctx.measureText(tag).width + 20;
  const mx = Math.max(16, Math.min(1008 - tw, (from.x + to.x) / 2 - tw / 2));
  let my = Math.max(126, Math.min(444, Math.min(from.y, to.y) - 56));
  // Keep pass pill completely clear of the ball carrier's overhead nameplate (using exact player scale).
  const ps = from.s < 14 ? from.s * (1 + (14 - from.s) * 0.16) : from.s;
  const nameTop = from.y - ps * 2.48 * 0.92 - ps * 0.56 - 24;
  const nameBot = nameTop + 28;
  const horizHit = mx < from.x + 86 && mx + tw > from.x - 86;
  if (horizHit && my < nameBot && my + 27 > nameTop) {
    my = Math.max(126, nameTop - 30);
    if (my + 27 > nameTop) my = Math.min(444, to.y + 16);
  }
  ctx.shadowColor = 'rgba(0,0,0,0.46)';
  ctx.shadowBlur = 7;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = shadow > 0.45 ? 'rgba(188,36,32,0.90)' : 'rgba(20,122,54,0.90)';
  ctx.beginPath();
  ctx.roundRect(mx, my, tw, 22, 5);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = sew > 1 ? '#ffd644' : 'rgba(255,255,255,0.68)';
  ctx.lineWidth = sew > 1 ? 1.8 : 1.1;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tag, mx + tw / 2, my + 11.5);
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

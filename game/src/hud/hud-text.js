// Shared drawing helpers for the broadcast graphics: panels, pills, outlined text.

export const FONT = '"Trebuchet MS", "Segoe UI", sans-serif';

export function panel(ctx, x, y, w, h, fill = 'rgba(10,14,30,0.86)', edge = null) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.fill();
  if (edge) {
    ctx.strokeStyle = edge;
    ctx.lineWidth = 2;
    ctx.stroke();
    // Every framed panel is a sewn patch: a running stitch just inside its edge.
    if (w >= 90 && h >= 30) seam(ctx, x, y, w, h, edge);
  }
}

/** A running stitch sewn just inside a patch edge, in the edge's own thread. */
export function seam(ctx, x, y, w, h, color, inset = 4) {
  ctx.save();
  ctx.globalAlpha *= 0.7;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.3;
  ctx.setLineDash([5, 4]);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.roundRect(x + inset, y + inset, w - inset * 2, h - inset * 2, 3);
  ctx.stroke();
  ctx.restore();
}

/** One cross-stitch: the mark a stitch leaves on the cloth, filled or still to sew. */
export function crossStitch(ctx, x, y, r, color, sewn = true) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = sewn ? color : 'rgba(255,255,255,0.22)';
  ctx.lineWidth = sewn ? 2.6 : 1.6;
  ctx.beginPath();
  ctx.moveTo(x - r, y - r);
  ctx.lineTo(x + r, y + r);
  ctx.moveTo(x + r, y - r);
  ctx.lineTo(x - r, y + r);
  ctx.stroke();
  ctx.restore();
}

export function text(ctx, str, x, y, size, color = '#fff', align = 'left', weight = 800) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function outlined(ctx, str, x, y, size, color, outline = 'rgba(0,0,0,0.8)', align = 'center') {
  ctx.font = `900 ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(3, size / 6);
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function kitChip(ctx, x, y, w, h, kit) {
  ctx.fillStyle = kit.shirt;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = kit.trim;
  ctx.fillRect(x, y + h * 0.7, w, h * 0.3);
}

export function measure(ctx, str, size, weight = 800) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  return ctx.measureText(str).width;
}

/** Text shrunk until it fits `maxW` pixels (never below `minSize`), so card copy never spills. */
export function fitText(ctx, str, x, y, size, maxW, color = '#fff', align = 'left', weight = 800, minSize = 7.5) {
  let sz = size;
  while (sz > minSize && measure(ctx, str, sz, weight) > maxW) sz -= 0.5;
  text(ctx, str, x, y, sz, color, align, weight);
}

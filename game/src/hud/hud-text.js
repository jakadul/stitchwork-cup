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
  }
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

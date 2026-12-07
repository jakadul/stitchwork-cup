// Paints a shirt in its club pattern (plain, stripes, hoops, sash, halves) inside a torso rectangle.

export function paintShirt(ctx, x, y, w, h, kit) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - w * 0.08, y);
  ctx.lineTo(x + w * 1.08, y);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fillStyle = kit.shirt;
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = kit.trim;
  if (kit.pattern === 'stripes') {
    for (let i = 1; i < 5; i += 2) ctx.fillRect(x + (w * i) / 5, y, w / 5, h);
  } else if (kit.pattern === 'hoops') {
    for (let i = 1; i < 4; i += 2) ctx.fillRect(x - w * 0.1, y + (h * i) / 4, w * 1.2, h / 4);
  } else if (kit.pattern === 'sash') {
    ctx.beginPath();
    ctx.moveTo(x - w * 0.1, y);
    ctx.lineTo(x + w * 0.25, y);
    ctx.lineTo(x + w * 1.1, y + h);
    ctx.lineTo(x + w * 0.75, y + h);
    ctx.fill();
  } else if (kit.pattern === 'halves') {
    ctx.fillRect(x + w / 2, y, w * 0.6, h);
  }
  ctx.fillRect(x - w * 0.1, y, w * 1.2, Math.max(1, h * 0.08));
  ctx.restore();
}

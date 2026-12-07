// A flat top-down pitch for the stats screens: green stripes, white lines, both goals, in a box.
export function topDownPitch(ctx, x, y, w, h) {
  const sx = w / 105;
  const sy = h / 68;
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i % 2 ? '#2f8f46' : '#2a8340';
    ctx.fillRect(x + (i * w) / 10, y, w / 10 + 1, h);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h / 2, 9.15 * sx, 0, Math.PI * 2);
  ctx.stroke();
  for (const end of [0, 1]) {
    const bx = end ? x + w - 16.5 * sx : x;
    ctx.strokeRect(bx, y + (34 - 20.16) * sy, 16.5 * sx, 40.32 * sy);
    ctx.strokeRect(end ? x + w : x - 2 * sx, y + (34 - 3.66) * sy, 2 * sx, 7.32 * sy);
  }
  return { sx, sy, at: (px, py) => ({ x: x + px * sx, y: y + py * sy }) };
}

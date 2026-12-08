// Rain over the pitch and a floodlit evening tint; the drops slant with a seeded wind.

export function drawRain(ctx, weather, t) {
  if (!weather.rain) return;
  const n = Math.round(220 * weather.rain);
  ctx.strokeStyle = 'rgba(210,225,255,0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const seed = i * 97.13;
    const x = ((seed * 13.7 + t * 260) % 1100) - 40;
    const y = ((seed * 7.31 + t * 820) % 700) - 30;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 5, y + 16);
  }
  ctx.stroke();
}

export function drawDuskTint(ctx, weather) {
  if (!weather.dusk) return;
  ctx.fillStyle = `rgba(12,18,48,${weather.dusk * 0.055})`;
  ctx.fillRect(0, 0, 1024, 640);
}

// The forecast chip under the scoreboard: a small umbrella and the minute the weather turns, shown only
// while a front is on its way.
import { panel, text } from './hud-text.js';
import { forecastText } from '../stadiums/weather-front.js';

export function drawForecastChip(ctx, state, x = 16, y = 104) {
  const line = forecastText(state);
  if (!line) return;
  const w = 26 + line.length * 8.2;
  panel(ctx, x, y, w, 22, 'rgba(10,14,30,0.88)', '#7ee8ff');
  // Umbrella.
  ctx.fillStyle = '#7ee8ff';
  ctx.beginPath();
  ctx.arc(x + 13, y + 12, 6.5, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x + 12, y + 12, 2, 5.5);
  text(ctx, line, x + 24, y + 11, 11, '#cfe8ff', 'left', 900);
}

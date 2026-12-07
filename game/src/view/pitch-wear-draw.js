// The pitch wears as the match goes on: worn, muddy patches grow in the goalmouths and the centre
// circle, faster on a wet night. The grass at full time shows where the match was fought.
import { project } from './broadcast-camera.js';
import { PITCH, matchSpots } from '../pitch/pitch-wear.js';

export function drawPitchWear(ctx, cam, state) {
  const wear = state.wear;
  if (!wear) return;
  for (const spot of matchSpots(wear)) {
    if (spot.amount < 0.05) continue;
    const c = project(cam, spot.x, spot.y, 0);
    const rx = project(cam, spot.x + spot.r, spot.y, 0).x - c.x;
    const ry = Math.abs(project(cam, spot.x, spot.y + spot.r, 0).y - c.y);
    ctx.fillStyle = state.weather.wet ? `rgba(70,52,30,${0.45 * spot.amount})` : `rgba(150,140,80,${0.35 * spot.amount})`;
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, Math.abs(rx), Math.max(1, ry), 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export { PITCH };

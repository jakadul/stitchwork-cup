// Banners: the home end hangs long cloth banners in the club's colours over the front of the main
// stand, and they ripple harder the louder the crowd gets.
import { project } from '../view/broadcast-camera.js';

const WORDS = ['WEAVE IT', 'THREAD BY THREAD', 'NEVER SNAP'];

export function drawBanners(ctx, cam, state) {
  const club = state.teams[0].club;
  const roar = state.crowd.roar;
  ctx.save();
  ctx.globalAlpha = state.phase === 'goal' ? 0.95 : 0.62;
  [18, 52.5, 87].forEach((x, i) => {
    const a = project(cam, x - 7, 70.5, 3.2);
    const b = project(cam, x + 7, 70.5, 3.2);
    if (b.x < -20 || a.x > 1044) return;
    const h = a.s * 0.9;
    const w = b.x - a.x;
    ctx.save();
    ctx.beginPath();
    for (let k = 0; k <= 12; k++) {
      const px = a.x + (w * k) / 12;
      const py = a.y + Math.sin(state.t * (2 + roar * 4) + k * 0.8 + i) * h * 0.08 * (0.4 + roar);
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    for (let k = 12; k >= 0; k--) {
      const px = a.x + (w * k) / 12;
      const py = a.y + h + Math.sin(state.t * (2 + roar * 4) + k * 0.8 + i) * h * 0.08 * (0.4 + roar);
      ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = i % 2 ? club.trim : club.shirt;
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = i % 2 ? club.shirt : club.trim;
    ctx.font = `900 ${Math.max(7, Math.round(h * 0.62))}px "Trebuchet MS", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(i === 1 ? club.name.toUpperCase() : WORDS[i], a.x + w / 2, a.y + h / 2 + 1);
    ctx.restore();
  });
  ctx.restore();
}

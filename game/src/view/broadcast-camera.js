// The television camera: high in the near stand, panning along the touchline after the ball. It turns
// pitch metres (x along, y across, z up) into canvas pixels, and a mouse pixel back into a pitch spot.
import { PITCH } from '../pitch/pitch-geometry.js';

export const VIEW_W = 1024;
export const VIEW_H = 640;

export function createCamera() {
  const cam = { x: 52.5, y: -44, z: 30, lookY: 34, focal: 1320, cy: 330 };
  aimCamera(cam);
  return cam;
}

function aimCamera(cam) {
  const th = Math.atan2(cam.z, cam.lookY - cam.y);
  cam.cos = Math.cos(th);
  cam.sin = Math.sin(th);
}

/** Pans toward the ball (with a lead in the direction it travels), kept inside the pitch's ends. */
export function followBall(cam, ball, dt, shot = 'wide') {
  const lead = Math.max(-8, Math.min(8, ball.vx * 0.35));
  const edge = shot === 'close' ? 18 : 31;
  const target = shot === 'intro' ? 52.5 : Math.max(edge, Math.min(PITCH.length - edge, ball.x + lead));
  cam.x += (target - cam.x) * Math.min(1, dt * 2.6);
  // A goal pulls the camera in on the net, the line-up pulls back to show the whole pitch, open play
  // sits between them.
  const wantFocal = FOCALS[shot] ?? FOCALS.wide;
  cam.focal += (wantFocal - cam.focal) * Math.min(1, dt * 1.5);
  cam.lookY = shot === 'close' ? 30 : 34;
  aimCamera(cam);
}

export const FOCALS = { wide: 1320, close: 1900, intro: 640 };

/** Pitch point to canvas: {x, y, s} where s is pixels per metre at that depth. */
export function project(cam, x, y, z = 0) {
  const dx = x - cam.x;
  const dy = y - cam.y;
  const dz = z - cam.z;
  const depth = Math.max(0.5, dy * cam.cos - dz * cam.sin);
  const up = dy * cam.sin + dz * cam.cos;
  const s = cam.focal / depth;
  return { x: VIEW_W / 2 + dx * s, y: cam.cy - up * s, s, depth };
}

/** Canvas pixel to the pitch spot under it (on the grass, z = 0). */
export function unproject(cam, sx, sy) {
  const a = (cam.cy - sy) / cam.focal;
  const dz = -cam.z;
  const denom = cam.sin - a * cam.cos;
  const dy = Math.abs(denom) < 1e-4 ? 400 : (-dz * (cam.cos + a * cam.sin)) / denom;
  const depth = dy * cam.cos - dz * cam.sin;
  const dx = ((sx - VIEW_W / 2) / cam.focal) * depth;
  return { x: cam.x + dx, y: cam.y + Math.max(0, dy) };
}

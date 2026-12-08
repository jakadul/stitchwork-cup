// The stadium camera: supports a full 3-sided bowl view (both goals framed), a panning broadcast
// view, and a close action view. Turns pitch metres (x along, y across, z up) into canvas pixels.
import { PITCH } from '../pitch/pitch-geometry.js';

export const VIEW_W = 1024;
export const VIEW_H = 640;

export const CAM_RIGS = {
  bowl: { y: -54, z: 42, lookY: 34, focal: 790, cy: 326 },
  wide: { y: -44, z: 30, lookY: 34, focal: 1220, cy: 332 },
  close: { y: -38, z: 26, lookY: 32, focal: 1540, cy: 336 },
  intro: { y: -54, z: 42, lookY: 34, focal: 740, cy: 328 },
};

export const FOCALS = { bowl: 790, wide: 1220, close: 1540, intro: 740 };
export const CAM_MODES = ['bowl', 'wide', 'close'];

export function createCamera(mode = 'bowl') {
  const rig = CAM_RIGS[mode] ?? CAM_RIGS.bowl;
  const cam = { x: 52.5, ...rig, mode };
  aimCamera(cam);
  return cam;
}

export function applyRig(cam, shot = 'bowl') {
  const rig = CAM_RIGS[shot] ?? CAM_RIGS.bowl;
  cam.y = rig.y;
  cam.z = rig.z;
  cam.lookY = rig.lookY;
  cam.focal = rig.focal;
  cam.cy = rig.cy;
  aimCamera(cam);
}

export function cycleCameraMode(cam) {
  const i = CAM_MODES.indexOf(cam.mode ?? 'bowl');
  cam.mode = CAM_MODES[(i + 1) % CAM_MODES.length];
  return cam.mode;
}

/** Re-aims a camera whose position or look point was set by hand. */
export function applyAim(cam) {
  aimCamera(cam);
}

function aimCamera(cam) {
  const th = Math.atan2(cam.z, cam.lookY - cam.y);
  cam.cos = Math.cos(th);
  cam.sin = Math.sin(th);
}

/** Smoothly tracks the ball according to the active camera rig (bowl, wide, close, or intro). */
export function followBall(cam, ball, dt, shot = null) {
  const mode = shot ?? cam.mode ?? 'bowl';
  const rig = CAM_RIGS[mode] ?? CAM_RIGS.bowl;
  const lead = Math.max(-8, Math.min(8, ball.vx * 0.35));
  let target = 52.5;
  if (mode === 'bowl') {
    target = 52.5 + Math.max(-5.5, Math.min(5.5, (ball.x - 52.5) * 0.14));
  } else if (mode !== 'intro') {
    const edge = mode === 'close' ? 20 : 30;
    target = Math.max(edge, Math.min(PITCH.length - edge, ball.x + lead));
  }
  const k = Math.min(1, dt * 2.8);
  cam.x += (target - cam.x) * k;
  cam.y += (rig.y - cam.y) * Math.min(1, dt * 2.0);
  cam.z += (rig.z - cam.z) * Math.min(1, dt * 2.0);
  cam.lookY += (rig.lookY - cam.lookY) * Math.min(1, dt * 2.0);
  cam.focal += (rig.focal - cam.focal) * Math.min(1, dt * 2.0);
  cam.cy += (rig.cy - cam.cy) * Math.min(1, dt * 2.0);
  aimCamera(cam);
}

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

// Throw-in pocket positioning: when play restarts on the touchline, three teammates check into
// short, down-the-line, and inside-support pockets so the taker always has clean passing angles.
import { PITCH, attackDir } from '../pitch/pitch-geometry.js';

/** Returns a throw-in support spot {x, y} for teammates near the touchline restart, or null. */
export function throwInSpot(player, state) {
  const r = state.restart;
  if (!r || r.kind !== 'THROW-IN' || r.side !== player.side || r.taker === player || player.isKeeper) return null;
  const d = Math.hypot(player.x - r.x, player.y - r.y);
  if (d > 28) return null;
  const dir = attackDir(player.side, state.half);
  const inward = r.y < PITCH.width / 2 ? 1 : -1;
  const slot = player.idx % 3;
  if (slot === 0) {
    // Short option to feet inside the touchline.
    return { x: clampX(r.x + dir * 4), y: clampY(r.y + inward * 6.5) };
  }
  if (slot === 1) {
    // Down-the-line sprint pocket along the wing.
    return { x: clampX(r.x + dir * 13), y: clampY(r.y + inward * 3.5) };
  }
  // Safe inside-midfield recycle pocket.
  return { x: clampX(r.x - dir * 5), y: clampY(r.y + inward * 12) };
}

function clampX(x) {
  return Math.max(3, Math.min(PITCH.length - 3, x));
}

function clampY(y) {
  return Math.max(2, Math.min(PITCH.width - 2, y));
}

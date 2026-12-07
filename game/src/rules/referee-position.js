// The officials: the referee runs a diagonal about twelve metres from the ball, out of the passing
// lanes, and stops to point or hold up a card when he gives something. Two assistants patrol opposite
// touchlines, each level with the last defender in his half, and raise the flag for offside.
import { PITCH } from '../pitch/pitch-geometry.js';
import { latestEvent } from '../match/match-events.js';
import { offsideLineX } from './offside-flag.js';

export function createOfficials() {
  return {
    ref: { x: 52.5, y: 30, vx: 0, vy: 0, facing: 0, stride: 0 },
    lines: [
      { x: 30, y: PITCH.width + 1.2, vx: 0, vy: 0, facing: 0, stride: 0, half: 'left', flagUp: false },
      { x: 75, y: -1.4, vx: 0, vy: 0, facing: Math.PI, stride: 0, half: 'right', flagUp: false },
    ],
  };
}

function ease(o, tx, ty, dt, top = 6.5) {
  const dx = tx - o.x;
  const dy = ty - o.y;
  const d = Math.hypot(dx, dy);
  const want = d < 0.3 ? 0 : Math.min(top, d * 1.6);
  const vx = d ? (dx / d) * want : 0;
  const vy = d ? (dy / d) * want : 0;
  o.vx += (vx - o.vx) * Math.min(1, dt * 4);
  o.vy += (vy - o.vy) * Math.min(1, dt * 4);
  o.x += o.vx * dt;
  o.y += o.vy * dt;
  const sp = Math.hypot(o.vx, o.vy);
  if (sp > 0.3) o.facing = Math.atan2(o.vy, o.vx);
  o.stride += sp * dt * 1.6;
}

/** Moves the officials for one tick. */
export function updateOfficials(state, dt) {
  const off = state.officials ?? (state.officials = createOfficials());
  const ball = state.ball;
  const ref = off.ref;
  // The diagonal: behind the play and to the left of it, looking across.
  const side = ball.x < PITCH.length / 2 ? 1 : -1;
  ease(ref, ball.x - side * 9, Math.max(6, Math.min(PITCH.width - 6, ball.y + 10)), dt);
  const call = latestEvent(state, ['foul', 'card', 'offside', 'advantage'], 2.2);
  ref.call = call ? call.kind : null;
  ref.card = call && call.kind === 'card' ? call.colour : null;
  // Assistants: each runs the line level with the second-last defender in his half.
  for (const ln of off.lines) {
    const inLeft = ln.half === 'left';
    const defending = state.teams.findIndex((t, i) => (offsideLineX(state, 1 - i) < PITCH.length / 2) === inLeft);
    const attackers = defending >= 0 ? 1 - defending : 0;
    let x = offsideLineX(state, attackers);
    x = inLeft ? Math.min(PITCH.length / 2, Math.max(1, x)) : Math.max(PITCH.length / 2, Math.min(PITCH.length - 1, x));
    ease(ln, x, ln.y, dt, 7.5);
    ln.flagUp = !!call && call.kind === 'offside' && (call.x === undefined || true) && Math.abs(ln.x - ball.x) < 30;
  }
  return off;
}

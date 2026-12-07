// Builds a side of eleven for a match: names, numbers, skills around the club's rating, a look, and the
// formation anchor each player returns to.
import { formationSlots } from './formations.js';
import { makePlayerName, SKIN_TONES, HAIR_TONES } from './squad-names.js';
import { makeRandom } from '../core/seeded-random.js';
import { assignTraits } from './player-traits.js';

const NUMBERS = [1, 2, 5, 6, 3, 8, 4, 10, 7, 9, 11];

export function buildSquad(club, side, seed) {
  const rng = makeRandom(seed);
  const slots = formationSlots(club.formation);
  const squad = slots.map((slot, i) => {
    const r = club.rating;
    const s = (bias) => Math.max(0.2, Math.min(1, r + bias + rng.range(-0.12, 0.12)));
    return {
      id: side * 100 + i,
      side,
      idx: i,
      num: NUMBERS[i],
      name: makePlayerName(rng),
      role: slot.role,
      isKeeper: slot.role === 'GK',
      slot,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      facing: side === 0 ? 0 : Math.PI,
      breath: 1,
      sprinting: false,
      hasBall: false,
      stun: 0,
      kickCooldown: 0,
      tackleCooldown: 0,
      run: rng.range(0, 6),
      skill: {
        pace: s(slot.role === 'FW' ? 0.08 : slot.role === 'DF' ? -0.04 : 0),
        pass: s(slot.role === 'MF' ? 0.1 : 0),
        shot: s(slot.role === 'FW' ? 0.12 : slot.role === 'DF' ? -0.15 : 0),
        tackle: s(slot.role === 'DF' ? 0.12 : slot.role === 'FW' ? -0.15 : 0),
        dribble: s(slot.role === 'FW' ? 0.06 : 0),
        reflex: s(slot.role === 'GK' ? 0.1 : -0.3),
      },
      skin: rng.pick(SKIN_TONES),
      hair: rng.pick(HAIR_TONES),
      goals: 0,
    };
  });
  return assignTraits(squad, rng);
}

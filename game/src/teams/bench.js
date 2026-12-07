// The bench: five substitutes per club (two defenders, two midfielders, a forward), built from the same
// rating as the starters but a touch weaker, all with full breath.
import { makePlayerName, SKIN_TONES, HAIR_TONES } from './squad-names.js';
import { makeRandom } from '../core/seeded-random.js';
import { assignTraits } from './player-traits.js';

const BENCH_ROLES = ['DF', 'DF', 'MF', 'MF', 'FW'];
const BENCH_NUMBERS = [12, 14, 15, 16, 18];

export function buildBench(club, side, seed) {
  const rng = makeRandom(seed);
  const bench = BENCH_ROLES.map((role, i) => {
    const r = club.rating - 0.04;
    const s = (bias) => Math.max(0.2, Math.min(1, r + bias + rng.range(-0.1, 0.1)));
    return {
      id: side * 100 + 20 + i,
      side,
      idx: -1,
      num: BENCH_NUMBERS[i],
      name: makePlayerName(rng),
      role,
      isKeeper: false,
      benchRole: role,
      skill: {
        pace: s(role === 'FW' ? 0.08 : 0),
        pass: s(role === 'MF' ? 0.1 : 0),
        shot: s(role === 'FW' ? 0.12 : role === 'DF' ? -0.15 : 0),
        tackle: s(role === 'DF' ? 0.12 : role === 'FW' ? -0.15 : 0),
        dribble: s(role === 'FW' ? 0.06 : 0),
        reflex: s(-0.3),
      },
      skin: rng.pick(SKIN_TONES),
      hair: rng.pick(HAIR_TONES),
      goals: 0,
    };
  });
  return assignTraits(bench, rng);
}

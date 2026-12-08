// The matchday bench: seven substitutes per club (backup keeper, two defenders, two midfielders,
// two forwards) making a full 18-player squad per club (972 named players across 54 clubs).
import { makePlayerName, SKIN_TONES, HAIR_TONES } from './squad-names.js';
import { makeRandom } from '../core/seeded-random.js';
import { assignTraits } from './player-traits.js';

const BENCH_ROLES = ['GK', 'DF', 'DF', 'MF', 'MF', 'FW', 'FW'];
const BENCH_NUMBERS = [12, 14, 15, 16, 17, 18, 19];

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
      isKeeper: role === 'GK',
      benchRole: role,
      skill: {
        pace: s(role === 'FW' ? 0.08 : role === 'GK' ? -0.15 : 0),
        pass: s(role === 'MF' ? 0.1 : 0),
        shot: s(role === 'FW' ? 0.12 : role === 'DF' || role === 'GK' ? -0.15 : 0),
        tackle: s(role === 'DF' ? 0.12 : role === 'FW' ? -0.15 : 0),
        dribble: s(role === 'FW' ? 0.06 : role === 'GK' ? -0.2 : 0),
        reflex: s(role === 'GK' ? 0.12 : -0.3),
      },
      skin: rng.pick(SKIN_TONES),
      hair: rng.pick(HAIR_TONES),
      goals: 0,
    };
  });
  return assignTraits(bench, rng);
}

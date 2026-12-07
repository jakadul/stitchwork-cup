// Settles a cup tie the player does not play: each side's goals are drawn from its strength against the
// other's, and a level tie goes to the stronger thread (the higher-rated club, with a little luck).
import { clubById } from '../teams/clubs.js';

function poisson(mean, rng) {
  const l = Math.exp(-mean);
  let k = 0;
  let p = 1;
  do {
    k += 1;
    p *= rng.next();
  } while (p > l && k < 9);
  return k - 1;
}

export function simulateTie(aId, bId, rng) {
  const a = clubById(aId);
  const b = clubById(bId);
  let ga = poisson(1.2 + (a.rating - b.rating) * 3, rng);
  let gb = poisson(1.2 + (b.rating - a.rating) * 3, rng);
  if (ga === gb) {
    if (a.rating + rng.range(-0.1, 0.1) > b.rating) ga += 0.5;
    else gb += 0.5;
  }
  return { ga, gb };
}

// Pressing line height: determines how far up the pitch a defending side triggers its press trap
// based on its thread doctrine, current scoreline, and the minute on the clock.
import { doctrineFor } from '../tactics/thread-doctrine.js';
import { matchMinute } from '../match/match-state.js';

/** Fraction of pitch length (0..1) where `side` engages its first pressing line. */
export function pressEngagementLine(state, side) {
  const doc = doctrineFor(state, side);
  const diff = state.teams[side].score - state.teams[1 - side].score;
  const min = matchMinute(state);
  let h = doc.pressHeight;
  // Chasing a late goal pushes the pressing line higher; protecting a narrow lead drops deeper.
  if (min >= 70 && diff < 0) h += 0.14;
  else if (min >= 78 && diff > 0) h -= 0.12;
  return Math.max(0.24, Math.min(0.84, h));
}

/** True when the opposing carrier has crossed into `side`'s active pressing trigger zone. */
export function inPressZone(state, side, carrierProgress) {
  return carrierProgress >= 1 - pressEngagementLine(state, side);
}

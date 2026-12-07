// The numbers for the STATS page, collected in one place from the ledger and the match log: the usual
// football counts (possession, shots, corners, fouls, cards) next to the thread's own (stitches,
// longest thread, threads snapped, thread xG).
import { possessionShare } from '../thread/thread-ledger.js';
import { eventsOf } from '../match/match-events.js';
import { sideXg } from './expected-goals.js';

function cardsOf(state, side, colour) {
  return eventsOf(state, 'card', side).filter((e) => e.colour === colour).length;
}

/** Rows of [label, side 0 value, side 1 value, kind]; kind 'share' rows add up to 100. */
export function statRows(state) {
  const [la, lb] = state.ledger;
  const pos = possessionShare(state.ledger);
  const [xa, xb] = [sideXg(state, 0), sideXg(state, 1)];
  const count = (kind, side) => eventsOf(state, kind, side).length;
  return [
    ['POSSESSION %', Math.round(pos * 100), Math.round((1 - pos) * 100), 'share'],
    ['SHOTS', la.shots, lb.shots],
    ['ON TARGET', la.onTarget, lb.onTarget],
    ['EXPECTED GOALS', +xa.plain.toFixed(2), +xb.plain.toFixed(2), 'xg'],
    ['THREAD xG', +xa.thread.toFixed(2), +xb.thread.toFixed(2), 'xg'],
    ['TACKLES WON', la.tackles, lb.tackles],
    ['STITCHES WOVEN', la.stitches, lb.stitches],
    ['LONGEST THREAD', la.longest, lb.longest],
    ['THREADS SNAPPED', la.snappedAgainst, lb.snappedAgainst],
    ['CORNERS', count('corner', 0), count('corner', 1)],
    ['OFFSIDES', count('offside', 0), count('offside', 1)],
    ['FOULS', la.fouls, lb.fouls],
    ['YELLOW / RED', `${cardsOf(state, 0, 'yellow')} / ${cardsOf(state, 0, 'red')}`, `${cardsOf(state, 1, 'yellow')} / ${cardsOf(state, 1, 'red')}`, 'text'],
  ];
}

/** One sentence about what the thread was worth, for the caption under the bars. */
export function xgCaption(state, side) {
  const x = sideXg(state, side);
  if (x.shots === 0) return 'NO SHOTS: NOTHING FOR THE THREAD TO LOAD.';
  const share = x.plain > 0 ? Math.round((100 * x.added) / x.plain) : 0;
  return `THE THREAD ADDED ${x.added.toFixed(2)} xG TO ${x.shots} SHOTS (+${share}% ON THE SAME SPOTS UNLOADED).`;
}

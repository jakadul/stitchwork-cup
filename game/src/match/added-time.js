// Added time: goals, fouls, cards and substitutions each put a little time back on the clock. At the
// end of each half the fourth official's board shows the whole minutes that will be played.

const COST = { goal: 0.5, foul: 0.12, card: 0.35, sub: 0.3, penalty: 0.6, injury: 0.5 };

/** Adds the stoppage a kind of event is worth. */
export function addStoppage(state, kind) {
  state.stoppage = (state.stoppage ?? 0) + (COST[kind] ?? 0);
}

/** Adds a number of match seconds (time a side wasted) to the stoppage. */
export function addStoppageSeconds(state, seconds) {
  state.stoppage = (state.stoppage ?? 0) + seconds / 60;
}

/** Whole minutes shown on the board (at least 1). */
export function boardMinutes(state) {
  return Math.max(1, Math.round(state.stoppage ?? 0));
}

/** True while the board should be held up (the last minute of a half and the added time itself). */
export function boardUp(state) {
  return state.clock > 44 * 60 && state.clock < 45 * 60 + 30;
}

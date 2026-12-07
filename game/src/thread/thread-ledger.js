// Counts what each side wove: threads, stitches, the longest thread, threads snapped by the other side,
// and the thread each goal came from. The full-time sheet reads its verdict from this ledger.

export function createLedger() {
  const side = () => ({ stitches: 0, longest: 0, snappedAgainst: 0, snappedInOwnHalf: 0, frayed: 0, goalsByThread: [], shots: 0, unloadedShots: 0, onTarget: 0, tackles: 0, tacklesMissed: 0, possessionTicks: 0, sprintSeconds: 0, passes: 0, passesCompleted: 0, fouls: 0, cards: 0, blocks: 0 });
  return [side(), side()];
}

export function ledgerStitch(ledger, side, stitches) {
  const l = ledger[side];
  l.stitches += 1;
  l.passesCompleted += 1;
  l.longest = Math.max(l.longest, stitches);
}

export function ledgerSnap(ledger, snapped, ownHalf) {
  if (!snapped || snapped.side < 0 || snapped.stitches === 0) return;
  ledger[snapped.side].snappedAgainst += 1;
  if (ownHalf) ledger[snapped.side].snappedInOwnHalf += 1;
}

export function ledgerGoal(ledger, side, stitches, minute, scorer, how = {}) {
  ledger[side].goalsByThread.push({ stitches, minute, scorer, ...how });
}

/** Share of possession for side 0, 0..1. */
export function possessionShare(ledger) {
  const a = ledger[0].possessionTicks;
  const b = ledger[1].possessionTicks;
  return a + b > 0 ? a / (a + b) : 0.5;
}

// The live numbers under the scoreboard: shots, corners, thread xG and possession for both sides, as
// they stand. Small enough to ignore, there when you want to know whether the weave is paying.
import { panel, text } from './hud-text.js';
import { possessionShare } from '../thread/thread-ledger.js';
import { eventsOf } from '../match/match-events.js';
import { sideXg } from '../stats/expected-goals.js';

export function liveStatsLine(state) {
  const [la, lb] = state.ledger;
  const corners = [0, 1].map((s) => eventsOf(state, 'corner', s).length);
  const xg = [0, 1].map((s) => sideXg(state, s).thread.toFixed(1));
  const pos = Math.round(possessionShare(state.ledger) * 100);
  return `SHOTS ${la.shots}-${lb.shots} · CORNERS ${corners[0]}-${corners[1]} · THREAD xG ${xg[0]}-${xg[1]} · POSS ${pos}%`;
}

export function drawLiveStats(ctx, state, x = 16, y = 92) {
  panel(ctx, x, y, 330, 22, 'rgba(12,16,32,0.78)');
  text(ctx, liveStatsLine(state), x + 165, y + 11, 11, '#dfe6f3', 'center', 900);
}

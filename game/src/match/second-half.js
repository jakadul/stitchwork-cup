// Half time over: ends swap, the other side kicks off, and legs get some breath back.
import { lineUpForKickoff } from '../pitch/restart-rules.js';

/** Starts the second half: ends swap, the other side kicks off, legs get a little breath back. */
export function startSecondHalf(state) {
  state.half = 2;
  state.clock = 0;
  state.stoppage = 0;
  for (const p of state.players) p.breath = Math.min(1, p.breath + 0.35);
  lineUpForKickoff(state, 1);
  state.phase = 'kickoff';
  state.phaseTime = 0;
  state.thread.side = -1;
  state.thread.nodes = [];
  state.thread.stitches = 0;
}

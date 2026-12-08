// The commentator: reads the match log, picks the moment most worth a line (a goal beats a red card
// beats a penalty beats a long thread beats a snap beats a shot) and holds the line for a few seconds.
import { lineFor } from './commentary-lines.js';

const PRIORITY = { goal: 9, card: 7, weather: 6, injury: 5, chip: 6, slide: 5, save: 4, foul: 4, thread: 5, snap: 5, offside: 4, advantage: 4, corner: 3, shot: 3, counter: 2, feint: 2, tactic: 2, sub: 2 };
const HOLD = 3.8;
export const SHOW = 9;

export function createCommentary() {
  return { text: null, t: -99, seen: 0, priority: 0, said: 0 };
}

/** Called every tick: speaks about the newest worthwhile event. */
export function updateCommentary(state) {
  const c = state.commentary ?? (state.commentary = createCommentary());
  const events = state.events ?? [];
  if (c.seen > events.length) c.seen = 0;
  for (let i = c.seen; i < events.length; i++) {
    const ev = events[i];
    const pr = PRIORITY[ev.kind] ?? 0;
    if (ev.kind === 'shot' && ev.stitches >= 2 && ev.stitches < 4) continue;
    if (ev.kind === 'thread' && ev.stitches < 4) continue;
    if (ev.kind === 'snap' && ev.stitches < 3) continue;
    const busy = state.t - c.t < HOLD;
    if (busy && pr < c.priority) continue;
    const line = lineFor(ev, c.said + ev.minute);
    if (!line) continue;
    c.text = line;
    c.t = state.t;
    c.priority = pr;
    c.said += 1;
  }
  c.seen = events.length;
  return c;
}

/** The line to show right now, or null. */
export function currentLine(state) {
  const c = state.commentary;
  if (!c || !c.text || state.t - c.t > SHOW) return null;
  return c.text;
}

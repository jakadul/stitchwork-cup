// The match log: every notable moment (stitch milestones, snaps, shots, saves, fouls, cards, offsides,
// goals, substitutions) is written here once, with the minute. Commentary, the replay marker, the stats
// screens and the full-time verdict all read this one list instead of poking at each other.

/** Records an event and returns it. */
export function emit(state, kind, data = {}) {
  state.events = state.events ?? [];
  const minute = Math.floor(state.clock / 60) + (state.half === 2 ? 45 : 0);
  const ev = { kind, t: state.t, minute, half: state.half, ...data };
  state.events.push(ev);
  if (state.events.length > 5000) state.events.splice(0, state.events.length - 5000);
  return ev;
}

/** Events of one kind (optionally for one side). */
export function eventsOf(state, kind, side = null) {
  return (state.events ?? []).filter((e) => e.kind === kind && (side === null || e.side === side));
}

/** The latest event of any of the given kinds, if it happened within `within` real seconds. */
export function latestEvent(state, kinds, within = Infinity) {
  const list = state.events ?? [];
  for (let i = list.length - 1; i >= 0; i--) {
    const e = list[i];
    if (state.t - e.t > within) return null;
    if (kinds.includes(e.kind)) return e;
  }
  return null;
}

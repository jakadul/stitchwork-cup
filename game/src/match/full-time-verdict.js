// The full-time verdict: one line that says why the match went the way it did, read from the thread
// ledger. A loss names the avoidable cause; a win names what made it.

export function resultWord(state, side) {
  const a = state.teams[side].score;
  const b = state.teams[1 - side].score;
  return a > b ? 'WON' : a < b ? 'LOST' : 'DREW';
}

export function fullTimeVerdict(state, side) {
  const me = state.ledger[side];
  const them = state.ledger[1 - side];
  const word = resultWord(state, side);
  const score = `${state.teams[side].score}-${state.teams[1 - side].score}`;
  const loadedGoals = me.goalsByThread.filter((g) => g.stitches >= 3).length;
  const theirLoaded = them.goalsByThread.filter((g) => g.stitches >= 3);
  const reds = (state.cards ?? []).filter((c) => c.side === side && c.kind === 'red');
  const pensAgainst = them.penaltiesWon ?? 0;
  if (word === 'LOST') {
    if (reds.length) return `${word} ${score} · ${reds[0].name} SENT OFF — TEN MEN CANNOT COVER THE LANES`;
    if (pensAgainst > 0 && them.goalsByThread.some((g) => g.penalty)) {
      return `${word} ${score} · YOU GAVE AWAY ${pensAgainst} PENALT${pensAgainst === 1 ? 'Y' : 'IES'} — STOP LUNGING FROM BEHIND IN THE BOX`;
    }
    if (me.snappedInOwnHalf >= 3 && theirLoaded.length) {
      return `${word} ${score} · ${me.snappedInOwnHalf} THREADS SNAPPED IN YOUR OWN HALF — THEIR ${theirLoaded[0].minute}' GOAL CAME FROM THE PRESS`;
    }
    if (me.shots > 0 && me.goalsByThread.length === 0 && me.longest < 3) {
      return `${word} ${score} · ${me.shots} SHOTS, NONE LOADED PAST ${me.longest} STITCH${me.longest === 1 ? '' : 'ES'} — PASS BEFORE YOU SHOOT`;
    }
    if (me.frayed >= 3) return `${word} ${score} · ${me.frayed} THREADS FRAYED ON THE DRIBBLE — THE BALL WAS HELD TOO LONG`;
    if (me.stitches >= them.stitches && me.unloadedShots > 0) {
      return `${word} ${score} · YOU WOVE MORE (${me.stitches} v ${them.stitches}) BUT SHOT ${me.unloadedShots} TIME${me.unloadedShots === 1 ? "" : "S"} UNLOADED — WAIT FOR 3 STITCHES`;
    }
    if (me.stitches >= them.stitches) return `${word} ${score} · YOU WOVE MORE (${me.stitches} v ${them.stitches}) BUT THEY SNAPPED ${me.snappedAgainst} — PASS BEFORE THE PRESS ARRIVES`;
    return `${word} ${score} · THEY WOVE ${them.stitches} STITCHES TO YOUR ${me.stitches} — PRESS THEIR PASSERS EARLIER`;
  }
  if (word === 'WON') {
    if (loadedGoals > 0) return `${word} ${score} · ${loadedGoals} OF ${me.goalsByThread.length} GOALS FROM LOADED THREADS · LONGEST ${me.longest} STITCHES`;
    return `${word} ${score} · SNAPPED ${them.snappedAgainst} OF THEIR THREADS — THE PRESS WON IT`;
  }
  if (me.longest > them.longest) {
    return `${word} ${score} · LONGEST THREAD ${me.longest} v ${them.longest} BUT ONLY ${me.onTarget} OF ${me.shots} SHOTS ON TARGET`;
  }
  if (me.longest < them.longest) return `${word} ${score} · THEIR LONGEST THREAD ${them.longest} TO YOUR ${me.longest} — YOU WERE LUCKY TO HOLD ON`;
  return `${word} ${score} · LONGEST THREAD ${me.longest} v ${them.longest} — ONE MORE STITCH WOULD HAVE WON IT`;
}

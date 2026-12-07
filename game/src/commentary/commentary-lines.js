// What the commentator says about each kind of moment. Several lines per kind so a match does not
// repeat itself; every line is built from the event (names, stitches, minutes).

const pick = (list, n) => list[Math.abs(n) % list.length];

const LINES = {
  goal: [
    (e) => `${e.name}! ${e.stitches} STITCHES WOUND INTO THAT ONE AND IT FLIES IN`,
    (e) => `IN IT GOES — ${e.name}, OFF A ${e.stitches}-STITCH THREAD`,
    (e) => `${e.name} FINISHES WHAT ${e.stitches} PASSES STARTED`,
  ],
  goalUnloaded: [
    (e) => `${e.name} SCORES WITH NOTHING ON IT — PURE CHEEK`,
    (e) => `AN UNLOADED SHOT, AND STILL ${e.name} FINDS THE CORNER`,
  ],
  goalHeader: [(e) => `${e.name} RISES HIGHEST AND HEADS IT HOME`],
  goalPenalty: [(e) => `${e.name} SENDS THE KEEPER THE WRONG WAY FROM THE SPOT`],
  goalFreeKick: [(e) => `${e.name} BENDS THE FREE KICK OVER THE WALL AND IN`],
  thread: [
    (e) => `${e.stitches} STITCHES NOW — THIS SHOT IS LOADED`,
    (e) => `THEY KEEP WEAVING: ${e.stitches} IN A ROW, ${e.name} ON THE END OF IT`,
    (e) => `LISTEN TO THE CROWD — ${e.stitches} PASSES AND COUNTING`,
  ],
  snap: [
    (e) => `${e.name} SNAPS A ${e.stitches}-STITCH THREAD — ALL THAT WORK GONE`,
    (e) => `WHAT A PRESS FROM ${e.name}: ${e.stitches} STITCHES CUT`,
  ],
  shot: [
    (e) => (e.stitches >= 4 ? `${e.name} LETS FLY WITH ${e.stitches} STITCHES BEHIND IT` : `${e.name} TRIES HIS LUCK`),
    (e) => (e.stitches < 2 ? `TOO EARLY FROM ${e.name} — NOTHING LOADED ON THAT` : `${e.name} STRIKES IT`),
  ],
  foul: [
    (e) => `${e.by} CLIPS ${e.on} FROM BEHIND — ${e.restart}`,
    (e) => `THE WHISTLE GOES ON ${e.by}: ${e.restart}`,
  ],
  advantage: [(e) => `PLAY ON — THE REFEREE LETS ${e.on} RUN AND THE THREAD LIVES`],
  card: [
    (e) => (e.colour === 'red' ? `${e.name} IS OFF! A SECOND YELLOW AND IT IS TEN MEN` : `YELLOW CARD FOR ${e.name}`),
  ],
  offside: [(e) => `${e.name} WAS TOO EAGER — OFFSIDE, AND THE STITCH IS UNPICKED`],
  sub: [(e) => `FRESH LEGS: ${e.on} REPLACES A SPENT ${e.off}`],
};

/** The commentator's line for an event, or null when it is not worth a word. */
export function lineFor(ev, n = 0) {
  let kind = ev.kind;
  if (kind === 'goal') {
    if (ev.penalty) kind = 'goalPenalty';
    else if (ev.freeKick) kind = 'goalFreeKick';
    else if (ev.header) kind = 'goalHeader';
    else if (ev.stitches < 2) kind = 'goalUnloaded';
  }
  const list = LINES[kind];
  if (!list) return null;
  return pick(list, n)(ev);
}

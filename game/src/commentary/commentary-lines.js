// What the commentator says about each kind of moment. Draws on curated templates plus the
// 500+ line dynamic commentary bank covering stitch links, named moves, press traps and rockets.
import { linkCommentary, moveCommentary, pressTrapCommentary, risingGoalCommentary, COMMENTARY_LINE_COUNT } from './commentary-bank.js';

export { COMMENTARY_LINE_COUNT };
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
  saveHeld: [
    (e) => `${e.name} GATHERS IT — NOT ENOUGH ON THAT SHOT TO TROUBLE HIM`,
    (e) => `SAFE HANDS FROM ${e.name}`,
  ],
  saveParried: [
    (e) => `${e.name} CAN ONLY PARRY — THAT ONE STUNG HIS GLOVES`,
    (e) => `PUSHED AWAY BY ${e.name}! THE LOAD ON THAT SHOT WAS TOO MUCH TO HOLD`,
  ],
  chip: [(e) => `${e.name} SEES THE KEEPER OFF HIS LINE AND LIFTS IT OVER`],
  goalChip: [(e) => `${e.name} CHIPS IT OVER THE KEEPER — WHAT A FINISH`],
  feint: [(e) => `A DROP OF THE SHOULDER FROM ${e.name} AND HIS MARKER BUYS IT`],
  slide: [
    (e) => (e.outcome === 'won' ? `CRUNCHING SLIDE FROM ${e.by} — TAKES BALL AND SNAPS THE MOVE` : e.outcome === 'foul' ? `LATE SLIDE BY ${e.by} ON ${e.on} — STRAIGHT INTO THE BOOK` : `${e.by} COMMITS TO THE SLIDE AND COMES UP EMPTY`),
  ],
  tactic: [(e) => `TOUCHLINE CALL: SWITCHING TO ${e.formation} ${e.tactic}`],
  corner: [(e) => `CORNER — AND THE BOX FILLS UP`],
  injury: [(e) => `${e.name} IS DOWN AND HOLDING HIS ANKLE — HE WILL PLAY ON LIMPING, OR COME OFF`],
  weather: [(e) => (e.to === 'downpour' ? 'HERE COMES THE DOWNPOUR — WATCH THE GROUND PASSES DIE IN THE PUDDLES' : 'THE RAIN ARRIVES AND THE GRASS QUICKENS')],
  counter: [(e) => `${e.name} WINS IT AND THEY BREAK — NUMBERS FORWARD`],
  move: [(e, n) => moveCommentary(e.move, e.stitches ?? 3, n)],
  link: [(e, n) => linkCommentary(e.name, e.link ?? 'PASS', e.stitches ?? 2, n)],
  pressTrap: [(_e, n) => pressTrapCommentary(n)],
  goalRocket: [(e, n) => risingGoalCommentary(e.name, e.stitches ?? 5, e.riseM ?? '1.6', e.speedKmh ?? 112, n)],
};

/** The commentator's line for an event, or null when it is not worth a word. */
export function lineFor(ev, n = 0) {
  let kind = ev.kind;
  if (kind === 'save') kind = ev.outcome === 'parried' ? 'saveParried' : 'saveHeld';
  if (kind === 'goal') {
    if (ev.chip) kind = 'goalChip';
    else if (ev.penalty) kind = 'goalPenalty';
    else if (ev.freeKick) kind = 'goalFreeKick';
    else if (ev.header) kind = 'goalHeader';
    else if (ev.stitches >= 5) kind = 'goalRocket';
    else if (ev.stitches < 2) kind = 'goalUnloaded';
  }
  const list = LINES[kind];
  if (!list) return null;
  return pick(list, n)(ev, n);
}

// Team instructions. Every club has a way of playing, and the player can change his own side's from the
// pause menu. They pull the thread rule in different directions:
//   WEAVE      patient: waits for one more stitch before shooting, passes short, holds the ball less
//   DIRECT     shoots a stitch earlier, plays longer passes, gets forward fast
//   HIGH PRESS defends 8 m higher and sends a second man at the carrier, burning breath
//   LOW BLOCK  sits 8 m deeper and only presses in its own half, saving breath for the counter
export const TACTICS = {
  WEAVE: { name: 'WEAVE', shotStitches: 1, maxPass: 30, lineShift: 0, pressReach: 22, secondPresser: false, urge: -0.15 },
  DIRECT: { name: 'DIRECT', shotStitches: -1, maxPass: 46, lineShift: 0.03, pressReach: 22, secondPresser: false, urge: 0.15 },
  'HIGH PRESS': { name: 'HIGH PRESS', shotStitches: 0, maxPass: 38, lineShift: 0.08, pressReach: 34, secondPresser: true, urge: 0.05 },
  'LOW BLOCK': { name: 'LOW BLOCK', shotStitches: 0, maxPass: 42, lineShift: -0.08, pressReach: 12, secondPresser: false, urge: 0 },
};
export const TACTIC_ORDER = ['WEAVE', 'DIRECT', 'HIGH PRESS', 'LOW BLOCK'];

const CLUB_STYLE = {
  kel: 'WEAVE', brn: 'DIRECT', hal: 'HIGH PRESS', wym: 'LOW BLOCK', osp: 'WEAVE', tan: 'DIRECT', cin: 'HIGH PRESS', mar: 'LOW BLOCK',
  gul: 'HIGH PRESS', fen: 'DIRECT', aln: 'WEAVE', sel: 'LOW BLOCK', pen: 'DIRECT', dov: 'WEAVE', rok: 'HIGH PRESS', cop: 'LOW BLOCK',
};

/** The style a club plays by default. */
export function clubTactic(club) {
  return CLUB_STYLE[club.id] ?? 'WEAVE';
}

/** The instructions a side is following right now. */
export function tacticFor(state, side) {
  const team = state.teams[side];
  return TACTICS[team.tactic ?? clubTactic(team.club)] ?? TACTICS.WEAVE;
}

/** Cycles the player's side to the next instruction. */
export function nextTactic(team) {
  const i = TACTIC_ORDER.indexOf(team.tactic ?? clubTactic(team.club));
  team.tactic = TACTIC_ORDER[(i + 1) % TACTIC_ORDER.length];
  return team.tactic;
}

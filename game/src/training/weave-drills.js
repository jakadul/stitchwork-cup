// Stitchwork Training Ground: sixteen focused skill drills built on the live match engine covering
// pass-stitching, named link combinations, pressing traps, rising shots, chips, feints, and slides.
import { eventsOf } from '../match/match-events.js';

export const DRILLS = [
  {
    id: 'rocket',
    name: 'SIX-STITCH ROCKET',
    goal: 'Weave 6 consecutive passes and strike a x2.2 rocket shot.',
    hint: 'Click open teammates to add stitches; press R-CLICK or F once all 6 knots glow.',
    target: 1,
    measure: (m) => eventsOf(m, 'shot', 0).filter((e) => (e.stitches ?? 0) >= 6).length,
  },
  {
    id: 'feint',
    name: 'SHOULDER FEINT',
    goal: 'Drop the shoulder (X) three times while carrying to dodge closing pressers.',
    hint: 'Hold the ball near a defender and tap X to cut past his lunge without losing the thread.',
    target: 3,
    measure: (m) => eventsOf(m, 'feint', 0).length,
  },
  {
    id: 'chip',
    name: 'LOFTED CHIP',
    goal: 'Lift a chip shot (C) over the keeper from inside 24 metres.',
    hint: 'Weave 3+ stitches into the edge of the box and press C to lob the advancing keeper.',
    target: 2,
    measure: (m) => eventsOf(m, 'chip', 0).length,
  },
  {
    id: 'slide',
    name: 'SLIDE-SNAP COUNTER',
    goal: 'Win two committed slide tackles (V) cleanly from in front or beside the carrier.',
    hint: 'Close down the opponent and tap V within 3.3 metres — never slide from behind.',
    target: 2,
    measure: (m) => eventsOf(m, 'slide', 0).filter((e) => e.outcome === 'won').length,
  },
  {
    id: 'switch',
    name: 'SWITCH OF PLAY',
    goal: 'Complete two cross-field SWITCH stitch links (>24 m laterally) to open the weak flank.',
    hint: 'Aim across the pitch to the far winger when defenders crowd your side.',
    target: 2,
    measure: (m) => (m.ledger[0]?.links?.SWITCH ?? 0),
  },
  {
    id: 'onetwo',
    name: 'ONE-TWO BREAK',
    goal: 'Pull off two quick ONE-TWO wall combinations past pressing defenders.',
    hint: 'Pass with R or click a nearby teammate and bounce the return ball straight back.',
    target: 2,
    measure: (m) => (m.ledger[0]?.links?.['ONE-TWO'] ?? 0),
  },
  {
    id: 'through',
    name: 'THROUGH THE EYE',
    goal: 'Slide three incisive THROUGH passes into forward space ahead of runners.',
    hint: 'Watch the green open lane indicator and click the forward breaking past the line.',
    target: 3,
    measure: (m) => (m.ledger[0]?.links?.THROUGH ?? 0),
  },
  {
    id: 'press-trap',
    name: 'TWO-MAN PRESS TRAP',
    goal: 'Snap three opponent threads with coordinated high pressing (E).',
    hint: 'Switch to HIGH PRESS (T) and close the carrier while your partner shadows the lane.',
    target: 3,
    measure: (m) => (m.ledger[1]?.snappedAgainst ?? 0),
  },
  {
    id: 'out-back',
    name: 'OUT FROM THE BACK',
    goal: 'Weave 20 total stitches without letting a pass get intercepted in your own half.',
    hint: 'Use short wall passes from the back four before switching out wide.',
    target: 20,
    measure: (m) => (m.ledger[0]?.stitches ?? 0),
  },
  {
    id: 'named-moves',
    name: 'NAMED MOVE MASTERY',
    goal: 'Shape three named team moves in a single session.',
    hint: 'Combine switches, one-twos, overlaps, and through balls in one flowing thread.',
    target: 3,
    measure: (m) => (m.ledger[0]?.namedMoves ?? 0),
  },
  {
    id: 'rising-finish',
    name: 'RISING TOP-CORNER STRIKE',
    goal: 'Score from a loaded move of 4+ stitches that beats the diving keeper.',
    hint: 'Wait until at least 4 knots glow gold before right-clicking into the far corner.',
    target: 1,
    measure: (m) => m.goals.filter((g) => g.side === 0 && g.stitches >= 4).length,
  },
  {
    id: 'legs-control',
    name: 'TIRED LEGS COMPOSURE',
    goal: 'Complete 15 passes while keeping average team breath above 65%.',
    hint: 'Release SHIFT when you have space — let the ball do the running so legs last 90 minutes.',
    target: 15,
    measure: (m) => (m.ledger[0]?.passesCompleted ?? 0),
  },
  {
    id: 'lofted-switch',
    name: 'LOFTED DIAGONAL SWITCH',
    goal: 'Hit two lofted passes (>22 m) clear over the pressing midfield block.',
    hint: 'Aim diagonally across to the far flank winger and click to loft it cleanly over pressers.',
    target: 2,
    measure: (m) => (m.ledger[0]?.links?.LOFTED ?? 0),
  },
  {
    id: 'cutback-box',
    name: 'BYLINE CUTBACK SQUARE',
    goal: 'Drive to the byline and pull back two cutback passes toward the penalty spot.',
    hint: 'Push wide past the fullback then pass diagonally backward to the trailing midfielder.',
    target: 2,
    measure: (m) => (m.ledger[0]?.links?.CUTBACK ?? 0),
  },
  {
    id: 'wall-layoff',
    name: 'PRESSURE WALL LAYOFF',
    goal: 'Complete three first-touch WALL layoffs under immediate defender pressure.',
    hint: 'Pass within 1.5 seconds of receiving whenever a marker closes inside 6 metres.',
    target: 3,
    measure: (m) => (m.ledger[0]?.links?.WALL ?? 0),
  },
  {
    id: 'tactical-shift',
    name: 'MID-MATCH DOCTRINE SHIFT',
    goal: 'Switch formation or press block (T) and win back possession inside the opponent half.',
    hint: 'Press T to shift into HIGH PRESS or a new formation, then trap the carrier with E.',
    target: 2,
    measure: (m) => (m.ledger[0]?.tackles ?? 0),
  },
];

export function createTraining(drillIdx = 0) {
  return { idx: drillIdx % DRILLS.length, completed: new Set(), bannerT: 0 };
}

/** Returns progress { done, target, passed, drill } for the active training drill. */
export function drillStatus(training, match) {
  const drill = DRILLS[training.idx];
  const done = match ? drill.measure(match) : 0;
  const passed = done >= drill.target;
  if (passed) training.completed.add(drill.id);
  return { drill, done: Math.min(drill.target, done), target: drill.target, passed };
}

/** Cycles to the next training drill. */
export function nextDrill(training) {
  training.idx = (training.idx + 1) % DRILLS.length;
  return DRILLS[training.idx];
}

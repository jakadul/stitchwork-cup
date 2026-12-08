// Stitchwork Training Ground: four focused skill drills built on the real match engine so players
// can practice weaving a six-stitch rocket, dropping a feint past a press, chipping an advancing
// keeper, and snapping an opponent's thread with a timed slide tackle.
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

// Penalty shootout engine: five kicks apiece plus sudden death, played interactively from the spot
// when a cup knockout tie finishes level or directly from the title menu.
import { makeRandom } from '../core/seeded-random.js';

export const TARGETS = [
  { id: 'TL', label: 'TOP LEFT', x: -0.78, y: 0.78, risk: 0.14 },
  { id: 'TC', label: 'TOP CENTRE', x: 0, y: 0.84, risk: 0.1 },
  { id: 'TR', label: 'TOP RIGHT', x: 0.78, y: 0.78, risk: 0.14 },
  { id: 'BL', label: 'LOW LEFT', x: -0.76, y: 0.18, risk: 0.05 },
  { id: 'BC', label: 'LOW CENTRE', x: 0, y: 0.18, risk: 0.02 },
  { id: 'BR', label: 'LOW RIGHT', x: 0.76, y: 0.18, risk: 0.05 },
];

export function createShootout(homeClub, awayClub, seed = 7, cupContext = null) {
  return {
    home: homeClub,
    away: awayClub,
    rng: makeRandom(seed),
    cupContext,
    turn: 0, // 0 = home user kicks, 1 = away AI kicks (user dives)
    round: 1,
    history: [[], []],
    scores: [0, 0],
    phase: 'aim', // aim | flight | pause | done
    phaseT: 0,
    cursor: 2,
    keeperZone: 1,
    ball: { x: 0, y: 0.1, z: 0, tx: 0, ty: 0.5 },
    dive: { dir: 0, high: 0 },
    lastCall: 'CHOOSE YOUR CORNER (1-6 OR CLICK) · ENTER TO STRIKE',
    winner: null,
  };
}

function canStillCatch(scores, taken, side) {
  const other = 1 - side;
  const maxInitial = 5;
  const rem = Math.max(0, maxInitial - taken[side]);
  if (taken[0] >= maxInitial && taken[1] >= maxInitial) {
    if (taken[0] === taken[1] && scores[0] !== scores[1]) return false;
    return true;
  }
  return scores[side] + rem >= scores[other];
}

/** Checks whether the shootout has been mathematically decided. */
export function checkShootoutWinner(so) {
  const taken = [so.history[0].length, so.history[1].length];
  if (!canStillCatch(so.scores, taken, 0)) return 1;
  if (!canStillCatch(so.scores, taken, 1)) return 0;
  return null;
}

/** Fires the current kick given user's chosen target index (0..5) when shooting or dive (0=L,1=C,2=R) when saving. */
export function resolveKick(so, choiceIdx) {
  if (so.phase !== 'aim') return;
  let target;
  let diveZone;
  if (so.turn === 0) {
    target = TARGETS[choiceIdx % TARGETS.length];
    diveZone = so.rng.int(0, 2);
  } else {
    target = TARGETS[so.rng.int(0, TARGETS.length - 1)];
    diveZone = Math.max(0, Math.min(2, choiceIdx));
  }
  const targetZone = target.x < -0.2 ? 0 : target.x > 0.2 ? 2 : 1;
  const missed = so.rng.next() < target.risk * 0.65;
  const guessed = targetZone === diveZone;
  const saved = !missed && guessed && so.rng.next() < (target.y > 0.5 ? 0.58 : 0.78);
  const scored = !missed && !saved;
  so.ball = { x: 0, y: 0.1, z: 0, tx: missed ? target.x * 1.32 : target.x, ty: missed ? target.y + 0.32 : target.y };
  so.dive = { dir: diveZone - 1, high: target.y > 0.5 ? 1 : 0 };
  so.lastOutcome = scored ? 'GOAL' : saved ? 'SAVED' : 'MISSED';
  so.history[so.turn].push(scored ? 'G' : saved ? 'S' : 'M');
  if (scored) so.scores[so.turn] += 1;
  const sideName = so.turn === 0 ? so.home.short : so.away.short;
  so.lastCall = scored
    ? `GOAL ${sideName}! RIFLED INTO THE ${target.label}`
    : saved
      ? `SAVED! THE KEEPER READS ${target.label}`
      : `OVER THE BAR! ${sideName} SKIES IT WIDE`;
  so.phase = 'flight';
  so.phaseT = 0;
}

/** Advances the shootout animation and swaps kicker/keeper turns. */
export function stepShootout(so, dt) {
  so.phaseT += dt;
  if (so.phase === 'flight' && so.phaseT >= 0.75) {
    so.phase = 'pause';
    so.phaseT = 0;
  } else if (so.phase === 'pause' && so.phaseT >= 1.15) {
    const win = checkShootoutWinner(so);
    if (win !== null) {
      so.winner = win;
      so.phase = 'done';
      const champ = win === 0 ? so.home.name.toUpperCase() : so.away.name.toUpperCase();
      so.lastCall = `${champ} WIN THE SHOOTOUT ${so.scores[0]} - ${so.scores[1]}!`;
      return;
    }
    so.turn = 1 - so.turn;
    if (so.turn === 0) so.round += 1;
    so.phase = 'aim';
    so.phaseT = 0;
    so.lastCall = so.turn === 0
      ? 'YOUR KICK · PICK A CORNER (1-6 OR CLICK)'
      : 'YOUR SAVE · DIVE LEFT (1), STAY CENTRE (2) OR DIVE RIGHT (3)';
  }
}

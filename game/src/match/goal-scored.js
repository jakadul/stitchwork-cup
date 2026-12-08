// A goal: the score, the scorer and the stitches that loaded it go on the sheet; the crowd, morale,
// stoppage time, the celebration and the banner all follow.
import { ledgerGoal } from '../thread/thread-ledger.js';
import { attackGoalX } from '../pitch/pitch-geometry.js';
import { crowdGoal } from '../crowd/crowd-roar.js';
import { moraleEvent } from '../teams/morale-swing.js';
import { celebrateGoal } from '../celebrate/goal-celebration.js';
import { spawnGoalConfetti } from '../celebrate/goal-confetti.js';
import { matchMinute, pushTicker, playSound } from './match-state.js';
import { crowdDecibels } from '../ball/shot-telemetry.js';
import { emit } from './match-events.js';
import { addStoppage } from './added-time.js';

export function scoreGoal(state, endX) {
  const side = attackGoalX(0, state.half) === endX ? 0 : 1;
  const team = state.teams[side];
  team.score += 1;
  const touched = state.ball.lastKick;
  // A shot the keeper parried into his own net still belongs to the striker.
  const kick = touched && touched.kind === 'parry' ? touched.shotKick : touched;
  const own = !kick || kick.by.side !== side;
  const scorer = own ? `${kick ? kick.by.name : 'UNKNOWN'} (OG)` : kick.by.name;
  if (!own) {
    kick.by.goals += 1;
    // A goal is a shot on target. A parried one was counted at the parry; a header or a deflection
    // that was never struck as a shot is counted as one now, so shots never trail goals on the sheet.
    const led = state.ledger[side];
    if (touched.kind !== 'parry') led.onTarget += 1;
    if (kick.kind !== 'shot') led.shots += 1;
  }
  const stitches = kick && kick.kind === 'shot' && !own ? kick.stitches : 0;
  const minute = Math.min(matchMinute(state) + 1, state.half === 1 ? 45 : 90);
  const tele = state.lastShot;
  const riseM = tele ? Math.max(0.9, Math.max(tele.peakHeightM, state.ball.z)).toFixed(1) : Math.max(0.9, state.ball.z).toFixed(1);
  const speedKmh = tele ? tele.speedKmh : 96;
  const moveName = state.activeMove && state.activeMove.side === side ? state.activeMove.name : null;
  state.goals.push({ side, minute, scorer, stitches, riseM, speedKmh, moveName, score: [state.teams[0].score, state.teams[1].score] });
  ledgerGoal(state.ledger, side, stitches, minute, scorer, { penalty: !!(kick && kick.penalty && !own), header: !!(kick && kick.header && !own), freeKick: !!(kick && kick.freeKick && !own) });
  crowdGoal(state, side);
  const crowdDb = crowdDecibels(state);
  spawnGoalConfetti(state, endX, side);
  state.fx.push({ kind: 'net', x: endX, y: state.ball.y, z: state.ball.z, t: state.t });
  state.banner = { kind: 'goal', side, scorer, stitches, minute, riseM, speedKmh, moveName, crowdDb, t: state.t };
  state.phase = 'goal';
  state.phaseTime = 0;
  state.kickoffSide = 1 - side;
  addStoppage(state, 'goal');
  moraleEvent(team, 'goal');
  moraleEvent(state.teams[1 - side], 'conceded');
  state.rallyDue = 1 - side;
  emit(state, 'goal', { side, name: scorer, stitches, riseM, speedKmh, own, penalty: !!(kick && kick.penalty), freeKick: !!(kick && kick.freeKick), header: !!(kick && kick.header), chip: !!(kick && kick.chip && !own) });
  playSound(state, 'goal', 1);
  celebrateGoal(state);
  pushTicker(state, `GOAL ${team.club.short} · ${scorer} ${minute}' · ${stitches}-STITCH · ${riseM}M · ${crowdDb} dB`, side);
}

// Stitch badges: sixteen things worth doing once, checked when a match ends and kept across visits.
// Most of them are the thread rule pushed to its edge (a five-stitch thread, a rocket goal, a win
// without a frayed thread); the rest are football's own milestones.
import { eventsOf } from '../match/match-events.js';

const KEY = 'stitchwork-cup.badges.v1';

function chipGoal(state, side) {
  const chips = eventsOf(state, 'chip', side);
  return eventsOf(state, 'goal', side).some((g) => !g.own && chips.some((c) => g.t - c.t >= 0 && g.t - c.t < 4));
}

function cameBack(state, side) {
  return state.goals.some((g) => g.score[side] < g.score[1 - side]);
}

export const BADGES = [
  { id: 'knot', name: 'FIRST KNOT', note: 'A 3-STITCH THREAD', test: (c) => c.led.longest >= 3 },
  { id: 'loom', name: 'THE LOOM', note: 'A 5-STITCH THREAD', test: (c) => c.led.longest >= 5 },
  { id: 'rocket', name: 'ROCKET', note: 'SCORE FROM 6 STITCHES', test: (c) => c.led.goalsByThread.some((g) => g.stitches >= 6) },
  { id: 'loose', name: 'NO LOOSE ENDS', note: 'WIN, NO THREAD FRAYED', test: (c) => c.won && c.led.frayed === 0 },
  { id: 'snapper', name: 'SNAPPER', note: 'SNAP 15 OF THEIRS', test: (c) => c.them.snappedAgainst >= 15 },
  { id: 'unbroken', name: 'UNBROKEN', note: 'UNDER 6 SNAPPED', test: (c) => c.led.snappedAgainst < 6 },
  { id: 'clean', name: 'CLEAN SHEET', note: 'CONCEDE NOTHING', test: (c) => c.against === 0 },
  { id: 'hattrick', name: 'HAT-TRICK', note: 'ONE MAN SCORES 3', test: (c) => c.team.players.some((p) => p.goals >= 3) },
  { id: 'comeback', name: 'COMEBACK', note: 'WIN AFTER TRAILING', test: (c) => c.won && cameBack(c.state, c.side) },
  { id: 'thrash', name: 'THRASHING', note: 'WIN BY FOUR', test: (c) => c.for - c.against >= 4 },
  { id: 'header', name: 'AERIAL', note: 'SCORE A HEADER', test: (c) => c.led.goalsByThread.some((g) => g.header) },
  { id: 'spot', name: 'FROM THE SPOT', note: 'SCORE A PENALTY', test: (c) => c.led.goalsByThread.some((g) => g.penalty) },
  { id: 'wall', name: 'OVER THE WALL', note: 'SCORE A FREE KICK', test: (c) => c.led.goalsByThread.some((g) => g.freeKick) },
  { id: 'chip', name: 'OVER THE TOP', note: 'CHIP IT IN', test: (c) => chipGoal(c.state, c.side) },
  { id: 'tenmen', name: 'TEN MEN', note: 'WIN A MAN DOWN', test: (c) => c.won && c.team.players.some((p) => p.sentOff) },
  { id: 'storm', name: 'STORM WEAVERS', note: 'WIN IN A DOWNPOUR', test: (c) => c.won && c.state.weather.id === 'downpour' },
];

export function loadBadges() {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {};
  } catch {
    return {};
  }
}

/** Every badge a finished match earns for one side. */
export function badgesEarned(state, side) {
  const team = state.teams[side];
  const c = { state, side, team, led: state.ledger[side], them: state.ledger[1 - side], for: team.score, against: state.teams[1 - side].score };
  c.won = c.for > c.against;
  return BADGES.filter((b) => b.test(c));
}

/** Checks a finished match for the player's side; saves and returns the badges won for the first time. */
export function awardBadges(state, side) {
  const have = loadBadges();
  const team = state.teams[side];
  const fresh = badgesEarned(state, side).filter((b) => !have[b.id]);
  for (const b of fresh) have[b.id] = { minute: Date.now(), club: team.club.short };
  if (fresh.length) {
    try {
      localStorage.setItem(KEY, JSON.stringify(have));
    } catch {
      /* storage unavailable */
    }
  }
  return fresh;
}

/** "5/16" for the title screen. */
export function badgeTally(have = loadBadges()) {
  return `${BADGES.filter((b) => have[b.id]).length}/${BADGES.length}`;
}

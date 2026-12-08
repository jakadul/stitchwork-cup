// Everything a match is: two sides of eleven, the ball, the live thread, the ledger, the clock, the
// crowd and the queues the renderer and the sound read. One plain object, stepped by match-step.js.
import { clubRoster } from '../teams/club-roster.js';
import { kitsClash, changeKit } from '../teams/clubs.js';
import { createBall } from '../ball/ball-flight.js';
import { createThread } from '../thread/pass-thread-loom.js';
import { createLedger } from '../thread/thread-ledger.js';
import { makeRandom } from '../core/seeded-random.js';
import { createMorale } from '../teams/morale-swing.js';
import { pickCaptain } from '../teams/captain-armband.js';
import { applyDifficulty, levelByIndex } from '../ai/difficulty.js';
import { createWind } from '../stadiums/wind-drift.js';
import { layPuddles } from '../pitch/puddles.js';
import { planFront } from '../stadiums/weather-front.js';
import { rivalryBetween } from '../season/club-rivalries.js';

export const HALF_GAME_SECONDS = 45 * 60;

export function createMatchState({ home, away, stadium, weather, seed = 7, halfRealSeconds = 150, humanSide = 0, cupRound = null, level = 1, tactic = null }) {
  const awayKit = kitsClash(home, away) ? changeKit(away) : away;
  const rosters = [clubRoster(home, 0), clubRoster(away, 1)];
  const teams = [
    { side: 0, club: home, kit: home, score: 0, players: rosters[0].players },
    { side: 1, club: away, kit: awayKit, score: 0, players: rosters[1].players },
  ];
  teams.forEach((team, i) => {
    team.bench = rosters[i].bench;
    team.subsUsed = 0;
    team.morale = createMorale();
    team.tactic = null;
    team.thinkScale = 1;
    pickCaptain(team);
  });
  if (humanSide >= 0) {
    applyDifficulty(teams[1 - humanSide], levelByIndex(level));
    if (tactic) teams[humanSide].tactic = tactic;
  }
  const derby = rivalryBetween(home, away);
  return {
    rng: makeRandom(seed),
    seed,
    teams,
    players: [...teams[0].players, ...teams[1].players],
    ball: createBall(),
    thread: createThread(),
    snaps: [],
    ledger: createLedger(),
    stadium,
    weather: { ...weather },
    front: planFront(weather, seed),
    wind: createWind(stadium, weather, makeRandom(seed * 7 + 3)),
    puddles: layPuddles(weather, seed),
    cupRound,
    derby,
    half: 1,
    clock: 0, // match seconds within the half's 45 minutes, plus stoppage
    t: 0, // simulated real seconds since kick-off
    clockRate: HALF_GAME_SECONDS / halfRealSeconds,
    phase: 'kickoff',
    phaseTime: 0,
    kickoffSide: 0,
    restart: null,
    humanSide,
    selected: null,
    crowd: { roar: derby ? 0.42 : 0.25, joy: [0, 0], wave: 0, groan: 0 },
    confetti: [],
    subToast: null,
    ticker: [],
    goals: [],
    fx: [],
    sounds: [],
    aim: { x: 80, y: 34 },
    banner: null,
    paused: false,
  };
}

/** Minute shown on the scoreboard (1..90+). */
export function matchMinute(state) {
  return Math.floor(state.clock / 60) + (state.half === 2 ? 45 : 0);
}

/** 0 at kick-off, 1 at the final whistle. */
export function matchFraction(state) {
  return Math.min(1, (state.clock + (state.half === 2 ? 45 * 60 : 0)) / (90 * 60));
}

export function pushTicker(state, text, side = -1) {
  state.ticker.unshift({ text, side, t: state.t, minute: matchMinute(state) });
  if (state.ticker.length > 6) state.ticker.pop();
}

export function playSound(state, name, strength = 1) {
  state.sounds.push({ name, strength });
}

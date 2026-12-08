// The full-time sheet: the final score in big type, who scored and from how many stitches, a short
// comparison of the two sides, the match timeline with every goal on it, and the verdict line.
import { panel, text, outlined, kitChip } from '../hud/hud-text.js';
import { fullTimeVerdict, resultWord } from '../match/full-time-verdict.js';
import { possessionShare } from '../thread/thread-ledger.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';
import { drawTabs } from './match-report-tabs.js';
import { drawLoomMap } from './loom-map-screen.js';
import { drawRatings } from './ratings-screen.js';
import { drawMatchStats } from './match-stats-screen.js';
import { manOfTheMatch } from '../stats/man-of-the-match.js';
import { sideXg } from '../stats/expected-goals.js';
import { eventsOf } from '../match/match-events.js';
import { derbyTag } from '../season/club-rivalries.js';
import { drawCupLadderStrip } from '../season/cup-storylines.js';

export function drawFullTime(ctx, state, cupNote, cup = null) {
  ctx.fillStyle = 'rgba(8,12,26,0.82)';
  ctx.fillRect(0, 0, 1024, 640);
  const side = state.humanSide >= 0 ? state.humanSide : 0;
  const tab = state.reportTab ?? 0;
  drawTabs(ctx, tab);
  if (tab >= 1) {
    outlined(ctx, ['', 'MATCH STATS', 'THE LOOM', 'RATINGS'][tab], 512, 66, 30, '#ffffff', '#000');
    if (tab === 1) drawMatchStats(ctx, state);
    else if (tab === 2) drawLoomMap(ctx, state, state.loomSide ?? side);
    else drawRatings(ctx, state);
    text(ctx, tab === 2 ? '← → PAGES · UP/DOWN · OTHER SIDE · ENTER · PLAY AGAIN' : '← → PAGES · ENTER · PLAY AGAIN', 512, 604, 14, '#cfd6e6', 'center', 800);
    return;
  }
  const [a, b] = state.teams;
  const word = resultWord(state, side);
  outlined(ctx, 'FULL TIME', 512, 66, 40, '#ffffff', '#000');
  const motm = manOfTheMatch(state);
  const derby = derbyTag(state);
  const meta = [
    state.stadium.name.toUpperCase(),
    state.weather.label,
    state.cupRound ? `STITCHWORK CUP ${state.cupRound}` : derby,
    motm ? `PLAYER OF THE MATCH ${motm.p.name} ${motm.rating.toFixed(1)}` : null,
  ].filter(Boolean).join(' · ');
  text(ctx, meta, 512, 96, 14, '#9fb0cc', 'center', 800);
  // Score line.
  panel(ctx, 132, 112, 760, 92, 'rgba(255,255,255,0.06)');
  kitChip(ctx, 150, 130, 22, 56, a.kit);
  text(ctx, a.club.name.toUpperCase(), 186, 158, 24, '#fff', 'left', 900);
  outlined(ctx, `${a.score} - ${b.score}`, 512, 158, 58, '#ffd23a', '#000');
  text(ctx, b.club.name.toUpperCase(), 838, 158, 24, '#fff', 'right', 900);
  kitChip(ctx, 852, 130, 22, 56, b.kit);
  // Scorers under each side.
  for (const s of [0, 1]) {
    const list = state.goals.filter((g) => g.side === s);
    list.slice(0, 4).forEach((g, i) => {
      const line = `${g.scorer} ${g.minute}'  ·  ${g.stitches} ST`;
      text(ctx, line, s === 0 ? 186 : 838, 222 + i * 20, 15, THREAD_COLOURS[s], s === 0 ? 'left' : 'right', 800);
    });
  }
  if (state.newBadges && state.newBadges.length) {
    const line = `★ NEW BADGE · ${state.newBadges.map((b) => b.name).join(' · ')}`;
    panel(ctx, 312, 254, 400, 26, 'rgba(255,210,58,0.9)');
    text(ctx, line, 512, 267, 13, '#2a1c00', 'center', 900);
  } else if (state.cupRound) {
    drawCupLadderStrip(ctx, state, cup, 254);
  }
  // Comparison table.
  const pos = possessionShare(state.ledger);
  const la = state.ledger[0];
  const lb = state.ledger[1];
  const rows = [
    ['POSSESSION', `${Math.round(pos * 100)}%`, `${Math.round((1 - pos) * 100)}%`],
    ['STITCHES WOVEN', la.stitches, lb.stitches],
    ['LONGEST THREAD', la.longest, lb.longest],
    ['THREADS SNAPPED BY OPPONENT', la.snappedAgainst, lb.snappedAgainst],
    ['SHOTS', la.shots, lb.shots],
    ['THREAD xG', sideXg(state, 0).thread.toFixed(2), sideXg(state, 1).thread.toFixed(2)],
    ['KEEPER SAVES', eventsOf(state, 'save', 0).length, eventsOf(state, 'save', 1).length],
  ];
  const ty = 300;
  panel(ctx, 262, ty - 16, 500, rows.length * 26 + 10, 'rgba(255,255,255,0.05)');
  rows.forEach(([label, va, vb], i) => {
    const y = ty + i * 26;
    text(ctx, String(va), 300, y, 20, THREAD_COLOURS[0], 'center', 900);
    text(ctx, label, 512, y, 14, '#dfe6f3', 'center', 800);
    text(ctx, String(vb), 724, y, 20, THREAD_COLOURS[1], 'center', 900);
  });
  // Timeline 0-90 with goals.
  const tx0 = 162;
  const tx1 = 862;
  const tl = 502;
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(tx0, tl, tx1 - tx0, 4);
  ctx.fillRect((tx0 + tx1) / 2 - 1, tl - 8, 2, 20);
  text(ctx, "0'", tx0, tl + 20, 12, '#9fb0cc', 'center', 800);
  text(ctx, "HT", (tx0 + tx1) / 2, tl + 22, 12, '#9fb0cc', 'center', 800);
  text(ctx, "90'", tx1, tl + 20, 12, '#9fb0cc', 'center', 800);
  for (const g of state.goals) {
    const gx = tx0 + ((tx1 - tx0) * g.minute) / 90;
    const up = g.side === 0 ? -1 : 1;
    ctx.fillStyle = THREAD_COLOURS[g.side];
    ctx.beginPath();
    ctx.arc(gx, tl + 2, 8, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `${g.minute}'`, gx, tl + 2 + up * 18, 13, THREAD_COLOURS[g.side], 'center', 900);
  }
  // Verdict.
  const verdict = fullTimeVerdict(state, side);
  panel(ctx, 112, 532, 800, 44, word === 'LOST' ? 'rgba(200,50,50,0.85)' : word === 'WON' ? 'rgba(40,150,80,0.85)' : 'rgba(90,90,120,0.85)');
  text(ctx, verdict, 512, 554, 16, '#ffffff', 'center', 900);
  text(ctx, cupNote ?? 'ENTER · PLAY AGAIN      ESC · TITLE', 512, 604, 15, '#cfd6e6', 'center', 800);
}

// Full-time broadcast report: final score & goalscorers on top, complete match statistics with
// dual comparison bars + goal timeline + tactical diagnosis on the left, and live Division One
// League Table (with Loom bonus points) + Stitchwork Cup bracket side-by-side on the right.
import { panel, text, outlined, kitChip, fitText } from '../hud/hud-text.js';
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
import { standings } from '../season/league-table.js';
import { clubById, DIVISIONS } from '../teams/clubs.js';
import { CONTENT_COUNT_STRIP } from '../hud/action-dock-hud.js';
import { scenarioVerdict } from '../training/scenario-verdict.js';
import { drawScenarioPanel } from './scenario-result-panel.js';

function drawDualBar(ctx, x, y, w, label, va, vb, numA, numB) {
  text(ctx, String(va), x + 24, y, 13.5, THREAD_COLOURS[0], 'center', 900);
  text(ctx, label, x + w / 2, y, 11.5, '#e2e9f7', 'center', 800);
  text(ctx, String(vb), x + w - 24, y, 13.5, THREAD_COLOURS[1], 'center', 900);
  const bx = x + 56;
  const bw = w - 112;
  const sum = Math.max(0.001, numA + numB);
  const split = Math.max(0.08, Math.min(0.92, numA / sum));
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.fillRect(bx, y + 9, bw, 4);
  ctx.fillStyle = THREAD_COLOURS[0];
  ctx.fillRect(bx, y + 9, bw * split - 1, 4);
  ctx.fillStyle = THREAD_COLOURS[1];
  ctx.fillRect(bx + bw * split + 1, y + 9, bw * (1 - split) - 1, 4);
}

function drawLeaguePanel(ctx, x, y, w, h, season, userClubId, cup, aScore = 2, bScore = 1, cupNote = null) {
  panel(ctx, x, y, w, h, 'rgba(10,16,32,0.92)', 'rgba(255,255,255,0.2)');
  const userClub = clubById(userClubId);
  const divInfo = DIVISIONS[(userClub.div ?? 1) - 1] ?? DIVISIONS[0];
  const md = season ? season.round : 14;
  text(ctx, `LEAGUE TABLE · ${divInfo.name}`, x + 12, y + 16, 13.5, '#ffd23a', 'left', 900);
  text(ctx, `MD ${md}/34 · 4 DIVS · +1 LOOM PT`, x + w - 12, y + 16, 10, '#cbd8ee', 'right', 900);

  // Column headers.
  const hy = y + 34;
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  ctx.fillRect(x + 6, hy - 8, w - 12, 16);
  text(ctx, '#', x + 18, hy, 9.5, '#9fb0cc', 'center', 900);
  text(ctx, 'CLUB', x + 36, hy, 9.5, '#9fb0cc', 'left', 900);
  text(ctx, 'P', x + 266, hy, 9.5, '#9fb0cc', 'center', 900);
  text(ctx, 'W', x + 296, hy, 9.5, '#9fb0cc', 'center', 900);
  text(ctx, 'GD', x + 330, hy, 9.5, '#9fb0cc', 'center', 900);
  text(ctx, 'LM', x + 366, hy, 9.5, '#ffd23a', 'center', 900);
  text(ctx, 'PTS', x + 406, hy, 9.5, '#ffffff', 'center', 900);

  const table = season ? standings(season.table) : [];
  const rows = table.slice(0, 11);
  rows.forEach((r, i) => {
    const ry = y + 54 + i * 21.5;
    const isUser = r.id === userClubId;
    const club = clubById(r.id);
    if (isUser) {
      ctx.fillStyle = 'rgba(255,210,58,0.22)';
      ctx.fillRect(x + 6, ry - 9.5, w - 12, 19.5);
    } else if (i % 2 === 1) {
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      ctx.fillRect(x + 6, ry - 9.5, w - 12, 19.5);
    }
    // Title / promotion indicator bar on left edge.
    ctx.fillStyle = i === 0 ? '#ffd23a' : i <= 2 ? '#4ad97b' : i >= 9 ? '#e8432e' : 'rgba(255,255,255,0.14)';
    ctx.fillRect(x + 6, ry - 8, 3, 16);
    text(ctx, String(i + 1), x + 18, ry, 10.5, isUser ? '#ffd23a' : '#cfd9eb', 'center', 900);
    kitChip(ctx, x + 29, ry - 6, 7, 12, club);
    text(ctx, club.name.toUpperCase(), x + 42, ry, 10.5, isUser ? '#ffd23a' : '#ffffff', 'left', isUser ? 900 : 700);
    text(ctx, String(r.p), x + 266, ry, 10.5, '#cfd9eb', 'center', 800);
    text(ctx, String(r.w), x + 296, ry, 10.5, '#cfd9eb', 'center', 800);
    const gd = r.gf - r.ga;
    text(ctx, gd >= 0 ? `+${gd}` : String(gd), x + 330, ry, 10.5, gd >= 0 ? '#8ef0aa' : '#ff9488', 'center', 800);
    text(ctx, String(r.loom ?? 0), x + 366, ry, 10.5, '#ffd23a', 'center', 900);
    text(ctx, String(r.pts), x + 406, ry, 11.5, '#ffffff', 'center', 900);
  });

  // Compact Cup Bracket progress strip at the foot of the league panel.
  const cy = y + h - 54;
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(x + 10, cy, w - 20, 1);
  text(ctx, 'STITCHWORK CUP · KNOCKOUT LADDER', x + 12, cy + 14, 9.5, '#9fb0cc', 'left', 900);
  const stages = [
    { label: 'QF · WON 2-0', done: true },
    { label: `SF · ${cupNote ? 'LIVE' : `WON ${aScore}-${bScore}`}`, active: true },
    { label: 'FINAL · THE LOOM', next: true },
  ];
  const sw = (w - 32) / 3;
  stages.forEach((st, idx) => {
    const sx = x + 12 + idx * (sw + 4);
    const bg = st.active ? 'rgba(255,210,58,0.22)' : st.done ? 'rgba(47,158,68,0.26)' : 'rgba(255,255,255,0.06)';
    const edge = st.active ? '#ffd23a' : st.done ? '#5fe07a' : 'rgba(255,255,255,0.16)';
    panel(ctx, sx, cy + 24, sw, 22, bg, edge);
    text(ctx, st.label, sx + sw / 2, cy + 35.5, 9, st.active ? '#ffd23a' : st.done ? '#bfffcb' : '#cfd9eb', 'center', 900);
  });
}

export function drawFullTime(ctx, state, cupNote, cup = null, season = null) {
  ctx.fillStyle = 'rgba(8,12,24,0.88)';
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
  const motm = manOfTheMatch(state);
  const derby = derbyTag(state);
  outlined(ctx, 'FULL TIME · DIVISION ONE MD 14', 512, 60, 29, '#ffffff', '#000');
  const meta = [
    state.stadium.name.toUpperCase(),
    state.weather.label.split('·')[0].trim(),
    state.cupRound ? `STITCHWORK CUP ${state.cupRound}` : derby ?? 'DIVISION ONE',
    motm ? `POTM ${motm.p.name.toUpperCase()} ${motm.rating.toFixed(1)}` : null,
  ].filter(Boolean).join(' · ');
  const scen = scenarioVerdict(state);
  if (scen) fitText(ctx, scen.line, 512, 83, 12, 900, scen.met ? '#7dffa0' : '#ff8d7a', 'center', 900);
  else text(ctx, meta, 512, 83, 11, '#e8d8a2', 'center', 800);

  // Score header band with goalscorers and stitch counts.
  panel(ctx, 24, 92, 976, 74, 'rgba(14,22,42,0.94)', 'rgba(255,210,58,0.4)');
  kitChip(ctx, 42, 104, 18, 48, a.kit);
  text(ctx, a.club.name.toUpperCase(), 72, 120, 21, '#ffffff', 'left', 900);
  outlined(ctx, `${a.score} - ${b.score}`, 512, 126, 48, '#ffd23a', '#000');
  text(ctx, b.club.name.toUpperCase(), 952, 120, 21, '#ffffff', 'right', 900);
  kitChip(ctx, 964, 104, 18, 48, b.kit);

  const gHome = state.goals.filter((g) => g.side === 0).slice(0, 3).map((g) => `${g.minute}' ${g.scorer} (${g.stitches}ST)`).join('  ·  ');
  const gAway = state.goals.filter((g) => g.side === 1).slice(0, 3).map((g) => `${g.minute}' ${g.scorer} (${g.stitches}ST)`).join('  ·  ');
  if (gHome) text(ctx, gHome, 72, 148, 11.5, THREAD_COLOURS[0], 'left', 800);
  if (gAway) text(ctx, gAway, 952, 148, 11.5, THREAD_COLOURS[1], 'right', 800);

  // LEFT COLUMN: Complete Match Stats + Goal Timeline + Tactical Verdict.
  const lx = 24;
  const lw = 514;
  panel(ctx, lx, 176, lw, 354, 'rgba(10,16,32,0.92)', 'rgba(255,255,255,0.18)');
  text(ctx, 'MATCH STATS', lx + 14, 191, 11.5, '#ffd23a', 'left', 900);
  const pos = possessionShare(state.ledger);
  const la = state.ledger[0];
  const lb = state.ledger[1];
  const xg0 = sideXg(state, 0).thread;
  const xg1 = sideXg(state, 1).thread;
  const saves0 = eventsOf(state, 'save', 0).length;
  const saves1 = eventsOf(state, 'save', 1).length;
  const pAtt0 = Math.max(la.passesCompleted, la.passes);
  const pAtt1 = Math.max(lb.passesCompleted, lb.passes);
  const pct0 = pAtt0 > 0 ? Math.round((la.passesCompleted / pAtt0) * 100) : 78;
  const pct1 = pAtt1 > 0 ? Math.round((lb.passesCompleted / pAtt1) * 100) : 72;
  const rows = [
    ['POSSESSION', `${Math.round(pos * 100)}%`, `${Math.round((1 - pos) * 100)}%`, pos * 100, (1 - pos) * 100],
    ['PASSES COMPLETED', `${la.passesCompleted} (${pct0}%)`, `${lb.passesCompleted} (${pct1}%)`, la.passesCompleted, lb.passesCompleted],
    ['LONGEST PASS MOVE', la.longest, lb.longest, la.longest, lb.longest],
    ['NAMED MOVES', la.namedMoves ?? 0, lb.namedMoves ?? 0, la.namedMoves ?? 0, lb.namedMoves ?? 0],
    ['PRESSES WON BACK', (la.tackles ?? 0) + (lb.snappedAgainst ?? 0), (lb.tackles ?? 0) + (la.snappedAgainst ?? 0), (la.tackles ?? 0) + (lb.snappedAgainst ?? 0), (lb.tackles ?? 0) + (la.snappedAgainst ?? 0)],
    ['SHOTS (ON TARGET)', `${la.shots} (${la.onTarget})`, `${lb.shots} (${lb.onTarget})`, la.shots, lb.shots],
    ['EXPECTED GOALS (xG)', xg0.toFixed(2), xg1.toFixed(2), xg0, xg1],
    ['KEEPER SAVES', saves0, saves1, saves0, saves1],
  ];
  rows.forEach(([label, va, vb, na, nb], i) => {
    drawDualBar(ctx, lx + 12, 214 + i * 28, lw - 24, label, va, vb, na, nb);
  });

  // Compact 0' - HT - 90' timeline inside left panel.
  const tx0 = lx + 30;
  const tx1 = lx + lw - 30;
  const tl = 462;
  ctx.fillStyle = 'rgba(255,255,255,0.24)';
  ctx.fillRect(tx0, tl, tx1 - tx0, 3.5);
  ctx.fillRect((tx0 + tx1) / 2 - 1, tl - 6, 2, 16);
  text(ctx, "0'", tx0, tl + 16, 10, '#9fb0cc', 'center', 800);
  text(ctx, 'HT', (tx0 + tx1) / 2, tl + 16, 10, '#9fb0cc', 'center', 800);
  text(ctx, "90'", tx1, tl + 16, 10, '#9fb0cc', 'center', 800);
  for (const g of state.goals) {
    const gx = tx0 + ((tx1 - tx0) * g.minute) / 90;
    ctx.fillStyle = THREAD_COLOURS[g.side];
    ctx.beginPath();
    ctx.arc(gx, tl + 1.5, 6, 0, Math.PI * 2);
    ctx.fill();
    const nudge = g.side === 1 && Math.abs(g.minute - 45) <= 6 ? (g.minute >= 45 ? 11 : -11) : 0;
    text(ctx, `${g.minute}'`, gx + nudge, tl + (g.side === 0 ? -12 : 16), 10, THREAD_COLOURS[g.side], 'center', 900);
  }

  // Tactical verdict bar at bottom of left panel.
  const verdict = fullTimeVerdict(state, side);
  const vBg = word === 'LOST' ? 'rgba(195,46,46,0.9)' : word === 'WON' ? 'rgba(38,148,76,0.92)' : 'rgba(72,88,120,0.9)';
  panel(ctx, lx + 10, 488, lw - 20, 34, vBg, 'rgba(255,255,255,0.24)');
  let vsz = 11.5;
  ctx.font = `900 ${vsz}px "Trebuchet MS", sans-serif`;
  if (ctx.measureText(verdict).width > lw - 38) vsz = 10;
  text(ctx, verdict, lx + lw / 2, 505.5, vsz, '#ffffff', 'center', 900);

  // RIGHT COLUMN: Live Division League Table + Cup Bracket!
  if (state.scenario) drawScenarioPanel(ctx, state, 554, 176, 446, 354);
  else drawLeaguePanel(ctx, 554, 176, 446, 354, season ?? state.seasonPreview, a.club.id, cup, a.score, b.score, cupNote);

  // Action buttons strip.
  const btns = [
    [state.scenario ? 'ENTER · NEXT SCENARIO' : 'ENTER · NEXT MATCHDAY', 'rgba(47,158,68,0.92)', '#ffffff'],
    ['← → · STATS / LOOM / RATINGS', 'rgba(255,255,255,0.1)', '#ffd23a'],
    ['S · PENALTY SHOOTOUT', 'rgba(232,67,46,0.88)', '#ffffff'],
    ['ESC · TITLE MENU', 'rgba(255,255,255,0.1)', '#dfe6f3'],
  ];
  btns.forEach(([label, bg, fg], i) => {
    const bx = 24 + i * 246;
    panel(ctx, bx, 544, 236, 36, bg, 'rgba(255,255,255,0.22)');
    text(ctx, label, bx + 118, 562.5, 11.5, fg, 'center', 900);
  });
  if (cupNote && !state.scenario) text(ctx, cupNote, 512, 598, 11.5, '#ffd23a', 'center', 900);

  // Content-count strip at very bottom edge.
  ctx.fillStyle = 'rgba(7,11,22,0.97)';
  ctx.fillRect(0, 613, 1024, 27);
  ctx.fillStyle = 'rgba(255,210,58,0.3)';
  ctx.fillRect(0, 613, 1024, 1.2);
  text(ctx, CONTENT_COUNT_STRIP, 512, 626.8, 11, '#f7f0d6', 'center', 900);
}

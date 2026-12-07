// The title: the cup's name and its one rule, a worked example of a thread loading a shot, and the match
// setup (your club, the opponent, the ground, the weather, the half length) with Kick Off and The Cup.
import { panel, text, outlined, kitChip } from '../hud/hud-text.js';
import { CLUBS } from '../teams/clubs.js';
import { STADIUMS, WEATHERS } from '../stadiums/stadium-list.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';
import { LEVELS } from '../ai/difficulty.js';
import { clubTactic } from '../ai/team-tactics.js';
import { badgeTally } from '../records/stitch-badges.js';

export const HALF_LENGTHS = [1, 2, 3, 5];

export function createTitleMenu() {
  return { home: 0, away: 8, ground: 0, weather: 1, length: 1, level: 1, row: 0 };
}

const ROWS = ['YOUR CLUB', 'OPPONENT', 'GROUND', 'WEATHER', 'HALF LENGTH', 'DIFFICULTY'];
export const TITLE_ROWS = ROWS.length;

function rowValue(menu, i) {
  if (i === 0) return CLUBS[menu.home].name;
  if (i === 1) return CLUBS[menu.away].name;
  if (i === 2) return `${STADIUMS[menu.ground].name}, ${STADIUMS[menu.ground].town}`;
  if (i === 3) return WEATHERS[menu.weather].label;
  if (i === 4) return `${HALF_LENGTHS[menu.length]} MIN A HALF`;
  return LEVELS[menu.level].name;
}

export function changeRow(menu, row, delta) {
  const wrap = (v, n) => (v + delta + n) % n;
  if (row === 0) {
    menu.home = wrap(menu.home, CLUBS.length);
    if (menu.home === menu.away) menu.home = wrap(menu.home, CLUBS.length);
  } else if (row === 1) {
    menu.away = wrap(menu.away, CLUBS.length);
    if (menu.home === menu.away) menu.away = wrap(menu.away, CLUBS.length);
  } else if (row === 2) menu.ground = wrap(menu.ground, STADIUMS.length);
  else if (row === 3) menu.weather = wrap(menu.weather, WEATHERS.length);
  else if (row === 4) menu.length = wrap(menu.length, HALF_LENGTHS.length);
  else menu.level = wrap(menu.level, LEVELS.length);
}

/** Clickable areas: arrows on each row and the two big buttons. */
export function titleHitAreas() {
  const areas = [];
  ROWS.forEach((_, i) => {
    const y = 292 + i * 38;
    areas.push({ x: 560, y, w: 34, h: 34, act: 'prev', row: i });
    areas.push({ x: 950, y, w: 34, h: 34, act: 'next', row: i });
  });
  areas.push({ x: 560, y: 524, w: 136, h: 56, act: 'kickoff' });
  areas.push({ x: 704, y: 524, w: 136, h: 56, act: 'cup' });
  areas.push({ x: 848, y: 524, w: 136, h: 56, act: 'league' });
  areas.push({ x: 860, y: 20, w: 140, h: 30, act: 'howto' });
  areas.push({ x: 860, y: 56, w: 140, h: 30, act: 'badges' });
  return areas;
}

function exampleThread(ctx, x, y) {
  const c = THREAD_COLOURS[0];
  const knots = [[x, y + 60], [x + 70, y + 20], [x + 140, y + 70], [x + 210, y + 25]];
  ctx.strokeStyle = c;
  ctx.lineWidth = 5;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  knots.forEach(([kx, ky], i) => (i ? ctx.lineTo(kx, ky) : ctx.moveTo(kx, ky)));
  ctx.stroke();
  knots.forEach(([kx, ky], i) => {
    ctx.fillStyle = '#0c1226';
    ctx.beginPath();
    ctx.arc(kx, ky, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c;
    ctx.lineWidth = 3;
    ctx.stroke();
    text(ctx, String(i), kx, ky + 1, 15, c, 'center', 900);
  });
  // The shot from the last knot, rising into a goal.
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.moveTo(x + 224, y + 20);
  ctx.quadraticCurveTo(x + 300, y - 30, x + 350, y + 18);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.strokeRect(x + 340, y + 2, 46, 34);
  outlined(ctx, 'x1.6', x + 300, y - 28, 24, c, '#000');
}

export function drawTitle(ctx, menu, t) {
  ctx.fillStyle = 'rgba(8,12,26,0.72)';
  ctx.fillRect(0, 0, 1024, 640);
  // Logo.
  outlined(ctx, 'STITCHWORK', 272, 92, 66, '#ffd23a', '#000');
  outlined(ctx, 'CUP', 272, 150, 44, '#ffffff', '#000');
  ctx.fillStyle = '#e8432e';
  ctx.fillRect(52, 188, 440, 40);
  text(ctx, 'EVERY PASS LOADS THE SHOT', 272, 208, 24, '#ffffff', 'center', 900);
  // Rule card with a worked example.
  panel(ctx, 40, 248, 464, 330, 'rgba(12,18,38,0.92)');
  exampleThread(ctx, 70, 300);
  const lines = [
    ['3 PASSES = 3 STITCHES', 'THE NEXT SHOT RISES AT x1.6'],
    ['A TACKLE SNAPS THE THREAD', 'PRESS THEIR PASSERS, NOT THE BALL'],
    ['A HELD BALL FRAYS IT', 'ONE STITCH LOST EVERY 4 SECONDS'],
    ['SPRINTING COSTS BREATH', 'LEGS REFILL SLOWER LATE ON'],
  ];
  lines.forEach(([a, b], i) => {
    text(ctx, a, 66, 420 + i * 38, 16, THREAD_COLOURS[0], 'left', 900);
    text(ctx, b, 66, 438 + i * 38, 13, '#cfd6e6', 'left', 800);
  });
  // Match setup.
  text(ctx, 'MATCH SETUP', 560, 274, 15, '#9fb0cc', 'left', 900);
  ROWS.forEach((label, i) => {
    const y = 292 + i * 38;
    const on = menu.row === i;
    panel(ctx, 560, y, 424, 34, on ? 'rgba(255,210,58,0.22)' : 'rgba(255,255,255,0.08)', on ? '#ffd23a' : null);
    text(ctx, '<', 577, y + 17, 18, '#ffd23a', 'center', 900);
    text(ctx, '>', 967, y + 17, 18, '#ffd23a', 'center', 900);
    text(ctx, label, 600, y + 17, 12, '#9fb0cc', 'left', 900);
    if (i < 2) kitChip(ctx, 704, y + 7, 10, 20, CLUBS[i === 0 ? menu.home : menu.away]);
    text(ctx, rowValue(menu, i).toUpperCase(), i < 2 ? 722 : 704, y + 17, 15, '#ffffff', 'left', 800);
    if (i < 2) text(ctx, clubTactic(CLUBS[i === 0 ? menu.home : menu.away]), 950, y + 17, 10, '#ffd23a', 'right', 900);
  });
  const pulse = 0.85 + 0.15 * Math.sin(t * 4);
  panel(ctx, 560, 524, 136, 56, `rgba(232,67,46,${pulse})`);
  text(ctx, 'KICK OFF', 628, 545, 20, '#fff', 'center', 900);
  text(ctx, 'ENTER · FRIENDLY', 628, 566, 10, '#ffe0d8', 'center', 800);
  panel(ctx, 704, 524, 136, 56, 'rgba(31,95,209,0.95)');
  text(ctx, 'THE CUP', 772, 545, 20, '#fff', 'center', 900);
  text(ctx, 'C · 8 CLUBS · 3 ROUNDS', 772, 566, 10, '#d8e4ff', 'center', 800);
  panel(ctx, 848, 524, 136, 56, 'rgba(47,158,68,0.95)');
  text(ctx, 'THE LEAGUE', 916, 545, 17, '#fff', 'center', 900);
  text(ctx, 'L · 8 CLUBS · 7 ROUNDS', 916, 566, 10, '#dcffe4', 'center', 800);
  panel(ctx, 860, 20, 140, 30, 'rgba(255,255,255,0.12)');
  text(ctx, 'H · HOW TO PLAY', 930, 35, 12, '#ffffff', 'center', 900);
  panel(ctx, 860, 56, 140, 30, 'rgba(255,210,58,0.2)', '#ffd23a');
  text(ctx, `B · BADGES ${badgeTally()}`, 930, 71, 12, '#ffd23a', 'center', 900);
  text(ctx, '16 CLUBS · 256 NAMED PLAYERS · 8 GROUNDS · 4 TACTICS · 7 TRAITS · 16 BADGES · 6 STITCHES TO A ROCKET', 512, 612, 13, '#ffd23a', 'center', 900);
}

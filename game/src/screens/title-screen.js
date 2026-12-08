// The title: the cup's name and its one rule, a worked example of a thread loading a shot, and the match
// setup (your club, the opponent, the ground, the weather, the half length) with Kick Off and The Cup.
import { panel, text, outlined, kitChip } from '../hud/hud-text.js';
import { CLUBS } from '../teams/clubs.js';
import { STADIUMS, WEATHERS } from '../stadiums/stadium-list.js';
import { LEVELS } from '../ai/difficulty.js';
import { clubTactic } from '../ai/team-tactics.js';
import { badgeTally } from '../records/stitch-badges.js';
import { CONTENT_COUNT_STRIP } from '../hud/action-dock-hud.js';
import { drawRuleCard } from './title-rule-card.js';
import { MATCH_SCENARIOS } from '../training/match-scenarios.js';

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
  areas.push({ x: 860, y: 92, w: 140, h: 30, act: 'shootout' });
  areas.push({ x: 860, y: 128, w: 140, h: 30, act: 'drills' });
  areas.push({ x: 860, y: 164, w: 140, h: 30, act: 'scenarios' });
  return areas;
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
  drawRuleCard(ctx, 40, 248);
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
  text(ctx, 'L · 4 DIVS · 34 ROUNDS', 916, 566, 10, '#dcffe4', 'center', 800);
  panel(ctx, 860, 20, 140, 30, 'rgba(255,255,255,0.12)');
  text(ctx, 'H · HOW TO PLAY', 930, 35, 12, '#ffffff', 'center', 900);
  panel(ctx, 860, 56, 140, 30, 'rgba(255,210,58,0.2)', '#ffd23a');
  text(ctx, `B · BADGES ${badgeTally()}`, 930, 71, 12, '#ffd23a', 'center', 900);
  panel(ctx, 860, 92, 140, 30, 'rgba(232,67,46,0.24)', '#ff8d7a');
  text(ctx, 'S · SHOOTOUT', 930, 107, 12, '#ffd8cf', 'center', 900);
  panel(ctx, 860, 128, 140, 30, 'rgba(95,224,122,0.2)', '#5fe07a');
  text(ctx, 'D · 16 DRILLS', 930, 143, 12, '#c8ffd4', 'center', 900);
  panel(ctx, 860, 164, 140, 30, 'rgba(126,232,255,0.18)', '#7ee8ff');
  text(ctx, `X · ${MATCH_SCENARIOS.length} SCENARIOS`, 930, 179, 12, '#d6f7ff', 'center', 900);
  text(ctx, CONTENT_COUNT_STRIP, 512, 614, 10, '#ffd23a', 'center', 900);
}

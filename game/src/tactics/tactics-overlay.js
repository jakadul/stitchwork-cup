// In-match tactical board overlay (Key T): clean frosted pitch diagram showing live formation shape,
// thread doctrine cards (1-4), formation switcher (5-8), and remaining bench substitutions (B).
import { panel, text, outlined, fitText } from '../hud/hud-text.js';
import { TACTIC_ORDER, tacticFor } from '../ai/team-tactics.js';
import { FORMATION_NAMES, formationSlots } from '../teams/formations.js';
import { DOCTRINES } from './thread-doctrine.js';
import { subsRemaining } from '../breath/manual-sub.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';
import { PLAN_GAPS, COUNTER_STITCHES } from '../thread/counter-stitch.js';

/** Clickable hit regions for tactics and formations inside the tactical overlay. */
export function tacticsHitAreas() {
  const areas = [];
  TACTIC_ORDER.forEach((name, i) => {
    areas.push({ x: 162, y: 170 + i * 74, w: 360, h: 64, kind: 'tactic', value: name });
  });
  FORMATION_NAMES.forEach((name, i) => {
    areas.push({ x: 548 + (i % 2) * 160, y: 168 + Math.floor(i / 2) * 28, w: 152, h: 24, kind: 'formation', value: name });
  });
  areas.push({ x: 548, y: 478, w: 316, h: 38, kind: 'sub', value: 'sub' });
  return areas;
}

function drawMiniShape(ctx, x, y, w, h, formation, color) {
  panel(ctx, x, y, w, h, 'rgba(18,54,32,0.92)', 'rgba(255,255,255,0.35)');
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h / 2, 20, 0, Math.PI * 2);
  ctx.stroke();
  const slots = formationSlots(formation);
  for (let i = 0; i < slots.length; i++) {
    const s = slots[i];
    const px = x + 16 + s.u * (w - 32);
    const py = y + h - 14 - s.v * (h - 28);
    ctx.fillStyle = i === 0 ? '#2b3446' : color;
    ctx.beginPath();
    ctx.arc(px, py, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    text(ctx, s.role, px, py + 14, 9, '#dfe6f3', 'center', 800);
  }
}

export function drawTacticsOverlay(ctx, state) {
  const side = state.humanSide >= 0 ? state.humanSide : 0;
  const team = state.teams[side];
  const curTactic = tacticFor(state, side).name;
  const curFormation = team.formation ?? team.club.formation ?? '4-3-3';
  ctx.fillStyle = 'rgba(7,11,22,0.78)';
  ctx.fillRect(0, 0, 1024, 640);
  panel(ctx, 134, 86, 756, 468, 'rgba(12,17,33,0.96)', '#ffd23a');
  outlined(ctx, `${team.club.name.toUpperCase()} · TACTICAL BOARD`, 512, 122, 26, '#ffd23a', '#000');
  text(ctx, 'THREAD DOCTRINE (KEYS 1-4)', 162, 154, 12, '#9fb0cc', 'left', 900);
  TACTIC_ORDER.forEach((name, i) => {
    const y = 170 + i * 74;
    const on = curTactic === name;
    const doc = DOCTRINES[name];
    panel(ctx, 162, y, 360, 64, on ? 'rgba(255,210,58,0.2)' : 'rgba(255,255,255,0.06)', on ? '#ffd23a' : 'rgba(255,255,255,0.12)');
    text(ctx, `${i + 1} · ${name}`, 178, y + 22, 16, on ? '#ffd23a' : '#ffffff', 'left', 900);
    fitText(ctx, doc.tagline.toUpperCase(), 178, y + 45, 10, 330, '#cfd6e6', 'left', 700);
    // Every plan leaves one gap: the link that finds it sews a counter-stitch (two stitches).
    text(ctx, `GAP · ${PLAN_GAPS[name].link} ×${COUNTER_STITCHES}`, 508, y + 22, 10.5, '#ffd23a', 'right', 900);
  });
  text(ctx, '10 FORMATIONS (CLICK OR KEYS 5-9)', 548, 154, 11.5, '#9fb0cc', 'left', 900);
  FORMATION_NAMES.forEach((name, i) => {
    const x = 548 + (i % 2) * 160;
    const y = 168 + Math.floor(i / 2) * 28;
    const on = curFormation === name;
    panel(ctx, x, y, 152, 24, on ? 'rgba(255,210,58,0.24)' : 'rgba(255,255,255,0.06)', on ? '#ffd23a' : 'rgba(255,255,255,0.14)');
    text(ctx, name, x + 76, y + 12.5, 12.5, on ? '#ffd23a' : '#ffffff', 'center', 900);
  });
  drawMiniShape(ctx, 548, 314, 316, 156, curFormation, THREAD_COLOURS[side]);
  const left = subsRemaining(team);
  panel(ctx, 548, 478, 316, 38, left > 0 ? 'rgba(47,158,68,0.28)' : 'rgba(255,255,255,0.05)', left > 0 ? '#5fe07a' : null);
  text(ctx, left > 0 ? `B · MAKE SUBSTITUTION (${left} LEFT)` : 'ALL 3 SUBSTITUTIONS USED', 706, 497, 13, left > 0 ? '#bfffcb' : '#8a95ad', 'center', 900);
  text(ctx, 'T OR ESC · RESUME MATCH', 512, 534, 13, '#dfe6f3', 'center', 800);
}

// Penalty shootout renderer: dramatic behind-the-spot stadium view under floodlights with six
// target zones, diving keeper, kick ledger pips, and sudden-death banner.
import { panel, text, outlined, kitChip } from '../hud/hud-text.js';
import { TARGETS } from '../set-pieces/penalty-shootout.js';

const GOAL = { x: 252, y: 174, w: 520, h: 210 };

export function shootoutHitAreas(so) {
  if (so.phase !== 'aim') return [];
  if (so.turn === 0) {
    return TARGETS.map((t, i) => ({
      x: GOAL.x + (t.x * 0.5 + 0.5) * GOAL.w - 42,
      y: GOAL.y + (1 - t.y) * GOAL.h - 24,
      w: 84,
      h: 48,
      idx: i,
    }));
  }
  return [0, 1, 2].map((z) => ({
    x: GOAL.x + z * (GOAL.w / 3) + 12,
    y: GOAL.y + 44,
    w: GOAL.w / 3 - 24,
    h: 120,
    idx: z,
  }));
}

function drawPips(ctx, x, y, list, align) {
  const slots = Math.max(5, list.length);
  for (let i = 0; i < slots; i++) {
    const px = align === 'left' ? x + i * 22 : x - (slots - 1 - i) * 22;
    const r = list[i];
    ctx.fillStyle = r === 'G' ? '#5fe07a' : r ? '#ff5a4d' : 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.arc(px, y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

export function drawShootout(ctx, so) {
  // Floodlit evening sky + pitch perspective.
  const sky = ctx.createLinearGradient(0, 0, 0, 390);
  sky.addColorStop(0, '#0a1024');
  sky.addColorStop(1, '#1a2b4c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1024, 390);
  const turf = ctx.createLinearGradient(0, 384, 0, 640);
  turf.addColorStop(0, '#2c6c39');
  turf.addColorStop(1, '#1e4e29');
  ctx.fillStyle = turf;
  ctx.fillRect(0, 384, 1024, 256);
  // Penalty spot.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(512, 536, 12, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Goal net & frame.
  ctx.fillStyle = 'rgba(12,20,34,0.35)';
  ctx.fillRect(GOAL.x, GOAL.y, GOAL.w, GOAL.h);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1;
  for (let x = GOAL.x; x <= GOAL.x + GOAL.w; x += 26) {
    ctx.beginPath();
    ctx.moveTo(x, GOAL.y);
    ctx.lineTo(x, GOAL.y + GOAL.h);
    ctx.stroke();
  }
  for (let y = GOAL.y; y <= GOAL.y + GOAL.h; y += 26) {
    ctx.beginPath();
    ctx.moveTo(GOAL.x, y);
    ctx.lineTo(GOAL.x + GOAL.w, y);
    ctx.stroke();
  }
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 7;
  ctx.strokeRect(GOAL.x, GOAL.y, GOAL.w, GOAL.h);

  // Target zones or dive zones during aim phase.
  if (so.phase === 'aim') {
    const areas = shootoutHitAreas(so);
    areas.forEach((a, i) => {
      const sel = (so.turn === 0 ? so.cursor : so.keeperZone) === i;
      panel(ctx, a.x, a.y, a.w, a.h, sel ? 'rgba(255,210,58,0.28)' : 'rgba(12,18,34,0.52)', sel ? '#ffd23a' : 'rgba(255,255,255,0.35)');
      const label = so.turn === 0 ? `${i + 1} · ${TARGETS[i].id}` : ['1 · DIVE L', '2 · STAY', '3 · DIVE R'][i];
      text(ctx, label, a.x + a.w / 2, a.y + a.h / 2, 13, sel ? '#ffd23a' : '#ffffff', 'center', 900);
    });
  }

  // Goalkeeper silhouette diving on flight/pause.
  const kProgress = so.phase === 'aim' ? 0 : Math.min(1, so.phaseT / 0.5);
  const kx = 512 + so.dive.dir * 165 * kProgress;
  const ky = 342 - so.dive.high * 58 * kProgress;
  const keeperKit = so.turn === 0 ? so.away : so.home;
  ctx.save();
  ctx.translate(kx, ky);
  ctx.rotate(so.dive.dir * 0.95 * kProgress);
  ctx.fillStyle = keeperKit.keeper ?? '#22c55e';
  ctx.fillRect(-18, -32, 36, 48);
  ctx.fillStyle = '#f1c9a5';
  ctx.beginPath();
  ctx.arc(0, -44, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-24, -18, 8, 0, Math.PI * 2);
  ctx.arc(24, -18, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Ball trajectory from spot to target.
  const f = so.phase === 'aim' ? 0 : so.phase === 'flight' ? Math.min(1, so.phaseT / 0.6) : 1;
  const bx = 512 + (GOAL.x + (so.ball.tx * 0.5 + 0.5) * GOAL.w - 512) * f;
  const by = 532 + (GOAL.y + (1 - so.ball.ty) * GOAL.h - 532) * f - Math.sin(f * Math.PI) * 32;
  const br = 15 - f * 6;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#141824';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(bx, by, br, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Top shootout scoreboard.
  panel(ctx, 182, 22, 660, 88, 'rgba(10,14,28,0.94)', '#ffd23a');
  outlined(ctx, 'PENALTY SHOOTOUT', 512, 44, 20, '#ffd23a', '#000');
  kitChip(ctx, 202, 58, 12, 34, so.home);
  text(ctx, so.home.short, 224, 72, 22, '#ffffff', 'left', 900);
  drawPips(ctx, 290, 74, so.history[0], 'left');
  outlined(ctx, `${so.scores[0]} - ${so.scores[1]}`, 512, 76, 34, '#ffd23a', '#000');
  drawPips(ctx, 734, 74, so.history[1], 'right');
  text(ctx, so.away.short, 800, 72, 22, '#ffffff', 'right', 900);
  kitChip(ctx, 810, 58, 12, 34, so.away);

  // Callout strip.
  panel(ctx, 142, 574, 740, 42, 'rgba(10,14,28,0.92)', so.winner !== null ? '#5fe07a' : '#ffd23a');
  text(ctx, so.lastCall, 512, 595, 16, '#ffffff', 'center', 900);
  text(ctx, so.winner !== null ? 'ENTER · CONTINUE   ESC · TITLE' : '1-6 OR CLICK TARGET · ESC TITLE', 512, 628, 12, '#9fb0cc', 'center', 800);
}

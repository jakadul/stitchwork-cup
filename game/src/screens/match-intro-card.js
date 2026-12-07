// The line-up card shown while both sides stand in their halves before the first whistle: the fixture,
// each side's formation and kit, the ground and the weather, and the cup's rule in one strip.
import { panel, text, outlined, kitChip } from '../hud/hud-text.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';
import { tacticFor } from '../ai/team-tactics.js';
import { windLabel } from '../stadiums/wind-drift.js';
import { forecastText } from '../stadiums/weather-front.js';

const RULE_STRIP = ['1 PASS = 1 STITCH', 'STITCHES LOAD THE SHOT', 'A TACKLE SNAPS IT', 'A HELD BALL FRAYS IT'];

export function drawMatchIntro(ctx, state) {
  const [a, b] = state.teams;
  const y = 470;
  panel(ctx, 112, y, 800, 132, 'rgba(10,14,30,0.9)');
  outlined(ctx, 'KICK-OFF', 512, y + 22, 22, '#ffd23a', '#000');
  kitChip(ctx, 136, y + 44, 16, 40, a.kit);
  text(ctx, a.club.name.toUpperCase(), 162, y + 56, 21, '#ffffff', 'left', 900);
  text(ctx, `${a.club.formation} · ${tacticFor(state, 0).name} · HOME`, 162, y + 78, 13, THREAD_COLOURS[0], 'left', 800);
  text(ctx, 'v', 512, y + 64, 22, '#9fb0cc', 'center', 900);
  kitChip(ctx, 872, y + 44, 16, 40, b.kit);
  text(ctx, b.club.name.toUpperCase(), 862, y + 56, 21, '#ffffff', 'right', 900);
  text(ctx, `AWAY · ${tacticFor(state, 1).name} · ${b.club.formation}`, 862, y + 78, 13, THREAD_COLOURS[1], 'right', 800);
  text(ctx, `${state.stadium.name.toUpperCase()} · ${state.weather.label}${forecastText(state) ? ` · ${forecastText(state)}` : ''} · ${windLabel(state.wind)}`, 512, y + 90, 12, '#9fb0cc', 'center', 800);
  ctx.fillStyle = 'rgba(255,210,58,0.16)';
  ctx.fillRect(112, y + 104, 800, 28);
  RULE_STRIP.forEach((r, i) => text(ctx, r, 212 + i * 200, y + 118, 13, i % 2 ? '#ffffff' : '#ffd23a', 'center', 900));
}

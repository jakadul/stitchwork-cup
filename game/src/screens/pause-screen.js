// Pause: the match frozen under a panel with the controls, the rule, and the team sheet: your side's
// instructions (T changes them), its morale and the substitutions left.
import { panel, text, outlined } from '../hud/hud-text.js';
import { tacticFor } from '../ai/team-tactics.js';
import { moraleWord } from '../teams/morale-swing.js';
import { MAX_SUBS } from '../breath/tired-substitution.js';

const NOTES = {
  WEAVE: 'WAIT FOR ONE MORE STITCH · SHORT PASSES',
  DIRECT: 'SHOOT A STITCH SOONER · LONG PASSES',
  'HIGH PRESS': 'LINE 8 M HIGHER · TWO MEN PRESS · COSTS BREATH',
  'LOW BLOCK': 'LINE 8 M DEEPER · PRESS ONLY CLOSE · SAVES BREATH',
};

export function drawPause(ctx, state = null) {
  ctx.fillStyle = 'rgba(8,12,26,0.6)';
  ctx.fillRect(0, 0, 1024, 640);
  panel(ctx, 232, 110, 560, 420, 'rgba(12,18,38,0.95)', '#ffd23a');
  outlined(ctx, 'PAUSED', 512, 150, 40, '#ffd23a', '#000');
  const lines = [
    'WASD / ARROWS · RUN        SHIFT · SPRINT',
    'CLICK / SPACE · PASS TO THE MAN NEAREST THE CURSOR',
    'RIGHT-CLICK / F · SHOOT AT THE CURSOR',
    'E · PRESS AND TACKLE        Q · SWITCH PLAYER',
    'EVERY PASS ADDS A STITCH · STITCHES LOAD THE SHOT',
  ];
  lines.forEach((l, i) => text(ctx, l, 512, 196 + i * 28, 14, i === 4 ? '#ffd23a' : '#dfe6f3', 'center', 800));
  if (state) {
    const team = state.teams[0];
    const plan = tacticFor(state, 0);
    panel(ctx, 262, 344, 500, 120, 'rgba(255,255,255,0.06)');
    text(ctx, 'TEAM SHEET', 282, 364, 12, '#9fb0cc', 'left', 900);
    text(ctx, `T · INSTRUCTIONS: ${plan.name}`, 282, 392, 18, '#ffd23a', 'left', 900);
    text(ctx, NOTES[plan.name], 282, 414, 12, '#dfe6f3', 'left', 800);
    text(ctx, `MORALE: ${moraleWord(team)}   ·   SUBS LEFT: ${MAX_SUBS - (team.subsUsed ?? 0)}   ·   WIND ${state.wind ? state.wind.strength.toFixed(1) : 0} M/S`, 282, 444, 13, '#ffffff', 'left', 800);
  }
  text(ctx, 'ESC · RESUME      ENTER · QUIT TO TITLE', 512, 500, 15, '#ffffff', 'center', 900);
}

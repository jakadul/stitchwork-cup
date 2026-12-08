// The right-hand column of the full-time screen after a scenario: the brief, where it started, what it
// needed, the goals scored once it began, the counter-stitches sewn, and the verdict.
import { panel, text, fitText } from '../hud/hud-text.js';
import { MATCH_SCENARIOS } from '../training/match-scenarios.js';
import { scenarioVerdict, NEED_WORDS } from '../training/scenario-verdict.js';
import { countersSewn } from '../thread/counter-stitch.js';

function wrapLines(ctx, str, maxW, size) {
  ctx.font = `800 ${size}px "Trebuchet MS", sans-serif`;
  const out = [];
  let line = '';
  for (const word of str.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxW && line) {
      out.push(line);
      line = word;
    } else line = next;
  }
  if (line) out.push(line);
  return out;
}

export function drawScenarioPanel(ctx, state, x, y, w, h) {
  const sc = state.scenario;
  const v = scenarioVerdict(state);
  const idx = MATCH_SCENARIOS.findIndex((s) => s.id === sc.id);
  const good = v.met ? '#5fe07a' : '#ff8d7a';
  panel(ctx, x, y, w, h, 'rgba(10,16,30,0.94)', good);
  text(ctx, `SCENARIO ${idx + 1} OF ${MATCH_SCENARIOS.length}`, x + 14, y + 18, 11.5, '#9fb0cc', 'left', 900);
  fitText(ctx, sc.title.toUpperCase(), x + 14, y + 42, 19, w - 28, '#ffd23a', 'left', 900);
  wrapLines(ctx, sc.objective.toUpperCase(), w - 28, 11.5).slice(0, 3).forEach((l, i) => text(ctx, l, x + 14, y + 66 + i * 16, 11.5, '#e8eefb', 'left', 800));

  const a = state.teams[0].score;
  const b = state.teams[1].score;
  const rows = [
    ['STARTED', `${sc.startMin}' AT ${sc.score[0]}-${sc.score[1]}`],
    ['NEEDED', NEED_WORDS[v.need]],
    ['FULL TIME', `${a}-${b}`],
    ['COUNTER-STITCHES SEWN', String(countersSewn(state, 0))],
  ];
  rows.forEach(([k, val], i) => {
    const ry = y + 128 + i * 22;
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(x + 12, ry - 12, w - 24, 19);
    text(ctx, k, x + 20, ry, 11, '#9fb0cc', 'left', 900);
    text(ctx, val, x + w - 20, ry, 12, '#ffffff', 'right', 900);
  });

  text(ctx, 'GOALS AFTER THE SCENARIO BEGAN', x + 14, y + 224, 10.5, '#9fb0cc', 'left', 900);
  const fresh = state.goals.filter((g) => !g.earlier).slice(-4);
  if (!fresh.length) text(ctx, 'NONE', x + 14, y + 244, 11.5, '#8a95ad', 'left', 800);
  fresh.forEach((g, i) => {
    const who = typeof g.scorer === 'string' ? g.scorer : g.scorer?.name ?? '';
    const club = state.teams[g.side].club.name.split(' ')[0].toUpperCase();
    fitText(ctx, `${g.minute}' ${who} · ${club} · ${g.stitches}-STITCH`, x + 14, y + 244 + i * 17, 11.5, w - 28, g.side === 0 ? '#ffd23a' : '#7ee8ff', 'left', 800);
  });

  panel(ctx, x + 12, y + h - 52, w - 24, 40, v.met ? 'rgba(47,158,68,0.9)' : 'rgba(200,60,48,0.9)', 'rgba(255,255,255,0.3)');
  text(ctx, v.met ? 'SCENARIO WON' : 'SCENARIO LOST', x + w / 2, y + h - 31, 17, '#ffffff', 'center', 900);
}

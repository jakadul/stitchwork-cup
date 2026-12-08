// The scenario brief, pinned under the scoreboard for the first seconds of a scenario: which of the 32
// it is, its title, and the objective in the scenario's own words.
import { panel, text, fitText } from './hud-text.js';
import { MATCH_SCENARIOS } from '../training/match-scenarios.js';

const SHOW_SECONDS = 9;

export function drawScenarioCard(ctx, state) {
  const sc = state.scenario;
  if (!sc || state.banner) return;
  const age = state.t - (state.scenarioT ?? 0);
  if (age > SHOW_SECONDS) return;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, age * 3, (SHOW_SECONDS - age) * 1.5));
  const w = 620;
  const x = (1024 - w) / 2;
  const y = 106;
  panel(ctx, x, y, w, 54, 'rgba(10,15,30,0.93)', '#ffd23a');
  text(ctx, `SCENARIO ${sc.idx + 1} OF ${MATCH_SCENARIOS.length} · ${sc.title}`, 512, y + 18, 13.5, '#ffd23a', 'center', 900);
  fitText(ctx, sc.objective.toUpperCase(), 512, y + 37, 11, w - 30, '#eef2fa', 'center', 800);
  ctx.restore();
}

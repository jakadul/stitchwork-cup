// Did a scenario's objective come off? Read from the objective's own words and from the goals scored
// after the scenario began: a six-stitch rocket needs a 6-stitch goal; equalise or level needs the side
// unbeaten; a clean sheet needs the lead kept with nothing conceded; hold out, defend, or any lead to
// keep needs the side still ahead; everything else needs a win.

export function scenarioNeed(scenario) {
  const text = scenario.objective.toLowerCase();
  if (/6-stitch/.test(text)) return 'rocket';
  if (/equalise|level the/.test(text)) return 'unbeaten';
  if (/clean sheet|zero conceded|shut down/.test(text)) return 'clean';
  if (/hold out|defend/.test(text) || scenario.score[0] > scenario.score[1]) return 'ahead';
  return 'win';
}

export const NEED_WORDS = { rocket: 'A 6-STITCH GOAL', unbeaten: 'NOT BEATEN', clean: 'NOTHING CONCEDED', ahead: 'STILL AHEAD', win: 'A WIN' };

/** { met, need, line } for a match played as a scenario, or null for any other match. */
export function scenarioVerdict(state) {
  const sc = state.scenario;
  if (!sc) return null;
  const a = state.teams[0].score;
  const b = state.teams[1].score;
  const fresh = state.goals.filter((g) => !g.earlier);
  const need = scenarioNeed(sc);
  let met = a > b;
  if (need === 'rocket') met = fresh.some((g) => g.side === 0 && g.stitches >= 6);
  else if (need === 'unbeaten') met = a >= b;
  else if (need === 'clean') met = a > b && !fresh.some((g) => g.side === 1);
  return { met, need, line: `${met ? 'SCENARIO WON' : 'SCENARIO LOST'} · ${sc.title} · NEEDED ${NEED_WORDS[need]} · ${a}-${b}` };
}

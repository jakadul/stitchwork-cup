// Forty-eight playable tactical match scenarios spanning all three divisions, eight grounds, four
// weather fronts, late comebacks, press-trap locks, promotion deciders, and cup tiebreakers.
import { clubById } from '../teams/clubs.js';
import { stadiumById, weatherById } from '../stadiums/stadium-list.js';

const SPECS = [
  ['salt-derby', 'THE SALT COAST COMEBACK', 'kel', 'gul', 'loom', 'evening', 68, [0, 1], 'HIGH PRESS', 'Score twice in 22 minutes to overturn Gullstone under the floodlights.'],
  ['wet-trap', 'RAIN-SOAKED PRESS TRAP', 'kel', 'aln', 'saltyard', 'downpour', 72, [1, 1], 'HIGH PRESS', 'Snap three Alnmoor threads in the downpour and grab the winner.'],
  ['six-stitch-final', 'SIX-STITCH CUP FINALE', 'kel', 'hal', 'anvil', 'evening', 75, [2, 2], 'WEAVE', 'Score a 6-stitch Full Loom rocket before the 90th-minute whistle.'],
  ['protect-legs', 'PROTECT THE LEAD ON TIRED LEGS', 'kel', 'brn', 'bobbin', 'clear', 78, [2, 1], 'LOW BLOCK', 'Hold out for 12 minutes with heavy legs and make a smart sub (B).'],
  ['dunes-gale', 'SWITCH OUT OF THE DUNES', 'mar', 'osp', 'dunes', 'drizzle', 62, [0, 1], 'WEAVE', 'Use cross-field switches to break Osprey Quay high press.'],
  ['anvil-forge', 'IRON FORGE COUNTER', 'aln', 'cin', 'anvil', 'evening', 66, [1, 2], 'DIRECT', 'Punish Cinder Hill with two rapid Counter-Stitch breaks.'],
  ['mill-upset', 'GIANT KILLING AT SELBY MILL', 'sel', 'kel', 'heron', 'downpour', 70, [1, 1], 'LOW BLOCK', 'Deny the Division One leaders and steal a late cup upset.'],
  ['copper-derby', 'COPPER WORKS FLOODLIGHT CLASH', 'cop', 'rok', 'copper', 'evening', 64, [1, 1], 'WEAVE', 'Weave a 5-stitch move through Rookery Park midfield.'],
  ['div2-promo', 'DIVISION TWO PROMOTION SIX-POINTER', 'brm', 'kld', 'kiln', 'clear', 74, [0, 0], 'WEAVE', 'Break the deadlock to clinch automatic promotion to Division One.'],
  ['harbour-fog', 'MORLAND HARBOUR DRIZZLE', 'mrl', 'thd', 'saltyard', 'drizzle', 60, [0, 1], 'HIGH PRESS', 'Press Thornbridge in pairs and turn two turnovers into goals.'],
  ['spindle-press', 'SPINDLE PRESS BREAKER', 'ash', 'slt', 'loom', 'clear', 69, [1, 2], 'WEAVE', 'Beat Saltmarsh 2-man press three times and level the match.'],
  ['div3-title', 'DIVISION THREE TITLE DECIDER', 'yrm', 'nwd', 'dunes', 'evening', 76, [1, 1], 'DIRECT', 'Net the late title winner on the final day of Division Three.'],
  ['lantern-siege', 'LANTERN SIEGE', 'hal', 'pen', 'bobbin', 'evening', 71, [2, 2], 'HIGH PRESS', 'Pin Penrook Pilots inside their box for the decisive third goal.'],
  ['fenwick-comeback', 'HARRIERS LATE SURGE', 'fen', 'dov', 'heron', 'drizzle', 77, [0, 1], 'DIRECT', 'Score two goals in the closing thirteen minutes at Heron Meadow.'],
  ['wandering-loom', 'WYMARK 3-5-2 WING OVERLAP', 'wym', 'tan', 'kiln', 'clear', 65, [1, 1], 'WEAVE', 'Feed overlapping wingbacks to carve open Tannery Town.'],
  ['cinder-heat', 'CINDER HILL NIGHT FIRE', 'cin', 'kel', 'kiln', 'evening', 73, [2, 3], 'HIGH PRESS', 'Equalise against Kelpmouth using relentless paired pressing.'],
  ['brindle-wall', 'ONE-TWO AT BOBBIN PARK', 'brn', 'osp', 'bobbin', 'clear', 67, [0, 1], 'WEAVE', 'Break Osprey Quay with back-to-back one-two combinations.'],
  ['pilot-run', 'PILOTS COUNTER-ATTACK', 'pen', 'aln', 'saltyard', 'evening', 79, [1, 1], 'DIRECT', 'Launch a lethal 7-second counter-stitch from your own box.'],
  ['rookery-trap', 'THE ROOKERY TRAP', 'rok', 'gul', 'copper', 'downpour', 70, [0, 0], 'HIGH PRESS', 'Cut three Gullstone passing lanes and punish the error.'],
  ['weaverly-cup', 'WEAVERLY QUARTER-FINAL SHOCK', 'wvr', 'hal', 'loom', 'evening', 75, [1, 1], 'LOW BLOCK', 'Survive the Lanterns wave and strike from a 5-stitch weave.'],
  ['cragside-grit', 'CRAGSIDE FIVE-AT-THE-BACK', 'crg', 'brm', 'anvil', 'downpour', 80, [1, 0], 'LOW BLOCK', 'Defend a slim 1-0 margin in pouring rain with zero conceded.'],
  ['firthgate-spark', 'FIRTHGATE 3-4-1-2 DIAMOND', 'fth', 'hvn', 'saltyard', 'clear', 68, [1, 2], 'WEAVE', 'Thread through-balls through the central diamond to win 3-2.'],
  ['staithes-storm', 'SQUALL OVER STAITHES', 'stf', 'brk', 'dunes', 'downpour', 72, [2, 2], 'HIGH PRESS', 'Master skidding wet turf passes to grab the derby winner.'],
  ['derwent-shuttle', 'DERWENT MILL SHUTTLE', 'drw', 'lnt', 'copper', 'drizzle', 66, [0, 1], 'WEAVE', 'Complete 25 stitches and turn possession into two goals.'],
  ['cobbleford-climb', 'COBBLEFORD PLAY-OFF FINAL', 'cbl', 'plm', 'loom', 'evening', 78, [1, 1], 'DIRECT', 'Score in the final twelve minutes to earn Division Two glory.'],
  ['glenmoor-break', 'GLENMOOR THIRD-MAN RUN', 'gln', 'wkt', 'heron', 'clear', 64, [0, 1], 'WEAVE', 'Link three different players into the box for two clinical goals.'],
  ['skeinford-press', 'SKEINFORD HIGH LINE', 'skn', 'rdm', 'bobbin', 'evening', 71, [1, 1], 'HIGH PRESS', 'Win the ball in the final third and finish with a rising shot.'],
  ['calder-dockside', 'CALDER DOCKSIDE DERBY', 'cld', 'hrm', 'saltyard', 'drizzle', 73, [2, 2], 'DIRECT', 'Out-stitch Harrowmill under the dockland floodlights.'],
  ['mirekirk-miracle', 'MIREKIRK 82ND-MINUTE MIRACLE', 'mrk', 'trp', 'anvil', 'evening', 82, [1, 2], 'HIGH PRESS', 'Two goals in eight minutes to snatch victory at The Anvil.'],
  ['knitwell-weave', 'KNITWELL GOLDEN THREAD', 'knt', 'fnd', 'loom', 'clear', 69, [0, 0], 'WEAVE', 'Earn a bonus Loom Point with a 6-stitch goal against Fendrake.'],
  ['bowland-shield', 'BOWLAND CLEAN SHEET', 'bwl', 'swy', 'heron', 'drizzle', 76, [1, 0], 'LOW BLOCK', 'Shut down Swaleby Park with disciplined pressing and fresh subs.'],
  ['osterley-finale', 'OSTERLEY FINAL DAY THRILLER', 'ost', 'blv', 'copper', 'evening', 75, [2, 2], 'WEAVE', 'Weave the decisive goal in front of a packed Copper Works bowl.'],
  ['tarnwater-debut', 'TARNWATER FLOODLIGHT DEBUT', 'twn', 'kel', 'loom', 'evening', 68, [1, 1], 'WEAVE', 'Hold off Kelpmouth and grab a Division One statement victory.'],
  ['kestrel-weir-cup', 'KESTREL WEIR 3-4-2-1 TRAP', 'krs', 'aln', 'anvil', 'evening', 71, [0, 1], 'HIGH PRESS', 'Press Alnmoor Forge high with twin tens and turn the tie around.'],
  ['whelpton-docks', 'WHELPTON DOCKS DOWNPOUR', 'wlp', 'brm', 'saltyard', 'downpour', 66, [1, 2], 'DIRECT', 'Use lofted diagonal switches over wet turf to stun Bramley Looms.'],
  ['gravesend-climb', 'GRAVESEND PROMOTION PUSH', 'grv', 'kld', 'bobbin', 'clear', 74, [0, 0], 'WEAVE', 'Break Keldwater down with a 5-pass move to stay in the top three.'],
  ['larkmere-derby', 'LARKMERE TOWN LOCAL DERBY', 'lkm', 'sdg', 'heron', 'drizzle', 70, [1, 1], 'HIGH PRESS', 'Win the Division Three derby with a late pressing turnover.'],
  ['sedgewick-hold', 'SEDGEWICK RELEGATION SURVIVAL', 'sdg', 'yrm', 'dunes', 'clear', 79, [2, 1], 'LOW BLOCK', 'Defend the slim lead for eleven minutes to stay up on goal difference.'],
  ['six-pass-derby', 'LOOM POINT MASTERCLASS', 'kel', 'osp', 'loom', 'clear', 63, [1, 1], 'WEAVE', 'Win the match AND secure the bonus Loom Point with a 6-stitch goal.'],
  ['gullstone-revenge', 'GULLSTONE HARBOUR REMATCH', 'gul', 'kel', 'saltyard', 'evening', 69, [0, 1], 'HIGH PRESS', 'Snap two Kelpmouth moves in midfield and snatch a 2-1 comeback.'],
  ['anvil-shootout', 'SEMI-FINAL EXTRA PRESSURE', 'aln', 'hal', 'anvil', 'downpour', 81, [2, 2], 'WEAVE', 'Find a winning goal in nine minutes or hold your nerve in penalties.'],
  ['copper-switch', 'COPPERBECK FLANK OVERLOAD', 'cop', 'pen', 'copper', 'clear', 67, [0, 1], 'WEAVE', 'Stretch Penrook Pilots with two switches of play and finish clinically.'],
  ['marram-wind', 'GALE AT DUNE END', 'mar', 'wym', 'dunes', 'drizzle', 72, [1, 1], 'DIRECT', 'Play low wall passes under coastal wind to beat Wymark Wanderers.'],
  ['brindle-iron', 'BRINDLE LATE WINNER', 'brn', 'rok', 'bobbin', 'evening', 77, [1, 1], 'HIGH PRESS', 'Bring on two fresh bench subs and overwhelm tired Rookery legs.'],
  ['thornbridge-cup', 'GIANT-KILLER QUARTER-FINAL', 'thd', 'twn', 'kiln', 'evening', 74, [1, 1], 'LOW BLOCK', 'Counter-attack Division One Tarnwater City for a famous cup shock.'],
  ['saltmarsh-surge', 'SALTMARSH LATE SURGE', 'slt', 'mrl', 'saltyard', 'evening', 76, [1, 2], 'DIRECT', 'Score twice in fourteen minutes under the coastal floodlights.'],
  ['dovecote-wall', 'DOVECOTE FIVE-MAN SHIELD', 'dov', 'cin', 'heron', 'clear', 78, [1, 0], 'LOW BLOCK', 'Lock down Cinder Hill attacks using a disciplined 5-3-2 block.'],
  ['title-decider', 'MATCHDAY 34 TITLE FINALE', 'kel', 'aln', 'loom', 'evening', 75, [2, 2], 'WEAVE', 'Final fifteen minutes of the season — score once to lift the Division One crown.'],
];

export const MATCH_SCENARIOS = SPECS.map(([id, title, home, away, ground, weather, startMin, score, tactic, objective], idx) => ({
  idx,
  id,
  title,
  home,
  away,
  ground,
  weather,
  startMin,
  score,
  tactic,
  objective,
}));

/** Applies a scenario's starting minute, scoreline, and tactical doctrine to a fresh match state. */
export function applyScenario(state, scenario) {
  if (!scenario) return state;
  state.half = scenario.startMin >= 45 ? 2 : 1;
  state.clock = (scenario.startMin >= 45 ? scenario.startMin - 45 : scenario.startMin) * 60;
  state.teams[0].score = scenario.score[0];
  state.teams[1].score = scenario.score[1];
  state.teams[0].tactic = scenario.tactic;
  state.scenario = scenario;
  return state;
}

export function scenarioConfig(scenario) {
  return {
    home: clubById(scenario.home),
    away: clubById(scenario.away),
    stadium: stadiumById(scenario.ground),
    weather: weatherById(scenario.weather),
  };
}

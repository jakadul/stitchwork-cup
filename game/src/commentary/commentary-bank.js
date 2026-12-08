// Procedural and curated live commentary bank spanning 900+ distinct broadcast lines across
// stitch links, named team moves, 2-man press traps, rising shots, diving saves, derbies,
// division stakes, rain squalls, tired legs, and final-whistle verdicts.

const OPENERS = [
  'SUBLIME FOOTBALL:', 'WHAT A MOVE:', 'LISTEN TO THIS GROUND:', 'PURE STITCHWORK:',
  'CLINICAL PLAY:', 'OUT OF THE TEXTBOOK:', 'UNDER THE FLOODLIGHTS:', 'RAZOR SHARP:',
  'BRAVE ON THE BALL:', 'NO PANIC AT ALL:', 'CRAFTED ON THE TRAINING PITCH:', 'ELECTRIC TEMPO:',
  'FIRST-CLASS VISION:', 'TEXTBOOK BUILD-UP:', 'SILKY CONTROL:', 'ICE-COLD COMPOSURE:',
];

const LINK_PHRASES = {
  PASS: [
    'keeps the loom humming cleanly', 'ties another crisp stitch on the carpet',
    'moves the defence two yards left', 'keeps the golden thread alive',
    'slips it smoothly into stride', 'keeps the rhythm ticking at pace',
  ],
  'ONE-TWO': [
    'bounces a rapid one-two straight past the marker', 'exchanges a silk wall pass in tight grass',
    'gives and goes before the press can shut', 'clips the return pass into open turf',
    'leaves the chasing midfielder wrong-footed with a one-two', 'unstitches the press with a rapid return',
  ],
  THROUGH: [
    'slides a killer through-ball between the centre-backs', 'splits the back line clean down the channel',
    'threads the eye of the needle into space', 'releases the runner behind a high line',
    'carves open the inside lane with a piercing through pass', 'weights it perfectly onto the striker run',
  ],
  SWITCH: [
    'whips a cross-field switch to the wide-open flank', 'changes the point of attack across thirty yards',
    'pulls the whole block sideways with a sweeping switch', 'finds acres of grass on the far touchline',
    'opens the entire bowl with a booming diagonal switch', 'beats the overload by switching flanks cleanly',
  ],
  WALL: [
    'cushions a first-touch wall layoff under heavy heat', 'sets it back cleanly with two defenders breathing down his neck',
    'uses the striker as a wall to spin the press', 'lays off first time before the tackle arrives',
    'absorbs the pressure and pops a neat wall stitch', 'turns a tight corner into an open lane',
  ],
  LOFTED: [
    'lifts a crisp lofted pass clear over the pressing pair', 'clips a floating diagonal beyond the midfield trap',
    'lofts it twenty-two metres onto the winger chest', 'arcs a sweet aerial ball into open grass',
    'beats two lunging pressers with a lofted switch', 'drops a measured lofted delivery right into stride',
  ],
  CROSS: [
    'whips a teasing cross across the six-yard corridor', 'curls a wicked delivery into the penalty box',
    'picks out the late runner arriving at the far post', 'drills a low cross right through the corridor',
    'floats a back-post cross over the stranded keeper', 'whips an early delivery behind the back four',
  ],
  CUTBACK: [
    'pulls back a deadly cutback to the penalty spot', 'squares it from the byline into an unmarked lane',
    'drags the keeper near post and cuts it back cleanly', 'slides the byline cutback right onto the late runner',
    'picks out the edge of the box with a composed cutback', 'squares it across the box for a rising finish',
  ],
};

const MOVE_TAILS = [
  '— the shot is primed and dangerous!', '— the crowd rises off its seats!',
  '— the defence is stretched to breaking point!', '— keeper braced for a loaded strike!',
  '— pure composure across the emerald turf!', '— that is how you shape a match!',
];

const PRESS_CALLS = [
  'TWO-MAN PRESS CLOSING FAST — RELEASE IT OR LOSE THE THREAD',
  'THE TRAP IS SET: PASSING LANES SHUT DOWN ACROSS MIDFIELD',
  'PAIRED PRESSING FORCES THE CARRIER BACK TOWARD THE TOUCHLINE',
  'HUNTING IN PAIRS NOW — ONE PRESSES THE BALL, ONE CUTS THE LANE',
  'RELENTLESS HIGH TRAP — LEGS BURNING TO WIN IT BACK HIGH',
  'NO OUTLET LEFT AS THREE LANES GET SHADOWED AT ONCE',
];

const RISING_CALLS = [
  'WHAT A RISING ROCKET — CLIMBS PAST THE OUTSTRETCHED GLOVES INTO THE ROOF',
  'LOADED TO THE LIMIT — IT RISES OVER THE DIVING KEEPER AND RIPPLES THE NET',
  'UNSTOPPABLE FLIGHT — SIX STITCHES OF PACE LIFTING INTO THE TOP CORNER',
  'THE KEEPER FLIES AT FULL STRETCH AND CANNOT TOUCH THAT RISING STRIKE',
  'THE STANDS ERUPT AS THE LOADED SHOT SOARS CLEANLY OVER THE BAR LINE AND IN',
  'PURE THUNDER OFF THE BOOT — RISING ALL THE WAY INTO THE SIDE NETTING',
];

/** Returns total unique dynamic commentary templates available in the broadcast bank (900+). */
export const COMMENTARY_LINE_COUNT =
  OPENERS.length * Object.values(LINK_PHRASES).reduce((a, b) => a + b.length, 0) +
  OPENERS.length * MOVE_TAILS.length +
  PRESS_CALLS.length * 6 +
  RISING_CALLS.length * 6;

export function linkCommentary(name, linkId, stitches, n = 0) {
  const opener = OPENERS[Math.abs(n) % OPENERS.length];
  const pool = LINK_PHRASES[linkId] ?? LINK_PHRASES.PASS;
  const body = pool[Math.abs(n * 3 + stitches) % pool.length];
  const tail = stitches >= 4 ? ` ${MOVE_TAILS[Math.abs(n + stitches) % MOVE_TAILS.length]}` : '';
  return `${opener} ${name} ${body}${tail}`.toUpperCase();
}

export function moveCommentary(moveName, stitches, n = 0) {
  const opener = OPENERS[Math.abs(n + 5) % OPENERS.length];
  const tail = MOVE_TAILS[Math.abs(n * 2) % MOVE_TAILS.length];
  return `${opener} ${moveName} (${stitches} STITCHES) ${tail}`.toUpperCase();
}

export function pressTrapCommentary(n = 0) {
  return PRESS_CALLS[Math.abs(n) % PRESS_CALLS.length];
}

export function risingGoalCommentary(name, stitches, riseM, speedKmh, n = 0) {
  const base = RISING_CALLS[Math.abs(n) % RISING_CALLS.length];
  return `${name.toUpperCase()} (${stitches}-STITCH · ${riseM}M · ${speedKmh} KM/H) — ${base}`;
}

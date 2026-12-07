// The record book: the longest thread ever woven, the biggest win, rocket goals (six stitches) and
// matches played, kept across visits. The title and league screens read it.
const KEY = 'stitchwork-cup.records.v1';

export function emptyRecords() {
  return { played: 0, won: 0, longest: 0, biggestWin: null, rockets: 0, goals: 0 };
}

export function loadRecords() {
  try {
    return { ...emptyRecords(), ...(JSON.parse(localStorage.getItem(KEY) ?? 'null') ?? {}) };
  } catch {
    return emptyRecords();
  }
}

/** Adds a finished match (from the player's side) to the book and saves it; returns what was broken. */
export function recordMatch(state, side) {
  const rec = loadRecords();
  const me = state.teams[side];
  const them = state.teams[1 - side];
  const broken = [];
  rec.played += 1;
  if (me.score > them.score) rec.won += 1;
  rec.goals += me.score;
  const led = state.ledger[side];
  if (led.longest > rec.longest) {
    rec.longest = led.longest;
    broken.push(`LONGEST THREAD ${led.longest}`);
  }
  const margin = me.score - them.score;
  if (margin > 0 && (!rec.biggestWin || margin > rec.biggestWin.margin)) {
    rec.biggestWin = { margin, score: `${me.score}-${them.score}`, against: them.club.short };
    broken.push(`BIGGEST WIN ${me.score}-${them.score}`);
  }
  rec.rockets += led.goalsByThread.filter((g) => g.stitches >= 6).length;
  try {
    localStorage.setItem(KEY, JSON.stringify(rec));
  } catch {
    /* storage unavailable */
  }
  return broken;
}

/** One line for the title screen. */
export function recordsLine(rec) {
  if (!rec.played) return '';
  return `YOUR RECORD · ${rec.played} PLAYED · ${rec.won} WON · LONGEST THREAD ${rec.longest}${rec.rockets ? ` · ${rec.rockets} ROCKETS` : ''}`;
}

// The season review: every league match the user plays is logged (result, the score at 80 minutes, the
// longest thread, threads snapped in their own half, fines), and at the end the review adds up what
// the title race cost: points let slip after the 80th minute, loom points missed by a single stitch,
// points fined for remarks to the press. The biggest of these is the verdict.
import { standings } from './league-table.js';

function points(f, a) {
  return f > a ? 3 : f === a ? 1 : 0;
}

/** Logs the user's side (side 0) of a finished league match. */
export function logLeagueMatch(season, state) {
  season.log = season.log ?? [];
  const at80 = [0, 0];
  for (const g of state.goals) if (g.minute <= 80) at80[g.side] += 1;
  const [u, o] = state.teams;
  const led = state.ledger[0];
  season.log.push({
    round: season.round + 1,
    opp: o.club.short,
    for: u.score,
    against: o.score,
    lateSwing: points(at80[0], at80[1]) - points(u.score, o.score),
    longest: led.longest,
    oneShort: led.longest === 4,
    ownHalfSnaps: led.snappedInOwnHalf,
    frayed: led.frayed,
    fined: false,
  });
}

/** Marks the latest logged match as fined (called by the press room). */
export function logFine(season) {
  const last = (season.log ?? [])[season.log.length - 1];
  if (last) last.fined = true;
}

/** The costs that decided the season, biggest first: [{ label, points }]. */
export function seasonCosts(season) {
  const log = season.log ?? [];
  const late = log.reduce((s, m) => s + Math.max(0, m.lateSwing), 0);
  const shy = log.filter((m) => m.oneShort).length;
  const fines = log.filter((m) => m.fined).length;
  return [
    { label: `${late} POINT${late === 1 ? '' : 'S'} LET SLIP AFTER 80'`, points: late },
    { label: `${shy} LOOM POINT${shy === 1 ? '' : 'S'} MISSED BY ONE STITCH`, points: shy },
    { label: `${fines} POINT${fines === 1 ? '' : 'S'} FINED FOR PRESS REMARKS`, points: fines },
  ].sort((a, b) => b.points - a.points);
}

/** The headline and the verdict line for the review screen. */
export function seasonVerdict(season) {
  const table = standings(season.table);
  const place = table.findIndex((r) => r.id === season.user) + 1;
  const mine = table[place - 1];
  const gap = table[0].pts - mine.pts;
  const costs = seasonCosts(season).filter((c) => c.points > 0);
  const total = costs.reduce((s, c) => s + c.points, 0);
  if (place === 1) {
    const headline = 'CHAMPIONS OF THE THREAD LEAGUE';
    return { place, gap, headline, verdict: costs.length ? `WON IT DESPITE ${costs[0].label}` : 'WON IT WITHOUT DROPPING A POINT LATE' };
  }
  const headline = `${place}${['ST', 'ND', 'RD'][place - 1] ?? 'TH'} · ${gap} POINT${gap === 1 ? '' : 'S'} OFF THE TITLE`;
  if (!costs.length) return { place, gap, headline, verdict: 'NOTHING THROWN AWAY: THE SQUAD NEEDS MORE STITCHES, NOT MORE CARE' };
  const could = total >= gap ? 'ENOUGH TO HAVE WON IT' : 'NOT ENOUGH ON ITS OWN';
  return { place, gap, headline, verdict: `${costs[0].label} · ${costs.length > 1 ? `${costs[1].label} · ` : ''}${total} IN ALL: ${could}` };
}

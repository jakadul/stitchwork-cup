// Half time: the score, club names, cup/derby context, each side's thread report so far, one
// coaching note read from the ledger, and the team talk with two speeches and their numeric price.
import { panel, text, outlined, kitChip } from '../hud/hud-text.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';
import { talksFor } from '../match/half-time-talk.js';
import { derbyTag } from '../season/club-rivalries.js';

export function talkAreas() {
  return [0, 1].map((i) => ({ x: 152 + i * 370, y: 404, w: 350, h: 104, i }));
}

function coachingNote(state) {
  const me = state.ledger[state.humanSide >= 0 ? state.humanSide : 0];
  if (me.frayed >= 2) return 'YOU HELD THE BALL TOO LONG: THREADS FRAYED. PASS BEFORE THE FOURTH SECOND.';
  if (me.snappedInOwnHalf >= 2) return 'THEY SNAP YOUR THREADS IN YOUR OWN HALF. PLAY WIDE BEFORE THEIR PRESS ARRIVES.';
  if (me.longest < 3) return 'SHOTS WITHOUT STITCHES ARE SOFT. BUILD THREE PASSES BEFORE YOU SHOOT.';
  return 'THE THREAD HOLDS. KEEP BREATH FOR THE LAST TEN MINUTES: LEGS REFILL SLOWER LATE ON.';
}

export function drawHalfTime(ctx, state) {
  ctx.fillStyle = 'rgba(8,12,26,0.84)';
  ctx.fillRect(0, 0, 1024, 640);
  outlined(ctx, 'HALF TIME', 512, 86, 46, '#ffffff', '#000');
  const derby = derbyTag(state);
  const sub = [
    state.cupRound ? `STITCHWORK CUP · ${state.cupRound}` : 'STITCHWORK CUP',
    derby,
    `${state.stadium.name.toUpperCase()} · ${state.weather.label}`,
  ].filter(Boolean).join('  ·  ');
  text(ctx, sub, 512, 122, 13, '#ffd23a', 'center', 800);
  const [a, b] = state.teams;
  panel(ctx, 162, 146, 700, 88, 'rgba(255,255,255,0.06)', 'rgba(255,255,255,0.14)');
  kitChip(ctx, 182, 164, 18, 52, a.kit);
  text(ctx, a.club.name.toUpperCase(), 214, 190, 22, '#fff', 'left', 900);
  outlined(ctx, `${a.score} - ${b.score}`, 512, 190, 52, '#ffd23a', '#000');
  text(ctx, b.club.name.toUpperCase(), 810, 190, 22, '#fff', 'right', 900);
  kitChip(ctx, 824, 164, 18, 52, b.kit);
  [0, 1].forEach((s) => {
    const l = state.ledger[s];
    const x = s === 0 ? 300 : 724;
    text(ctx, `${l.stitches} STITCHES`, x, 266, 20, THREAD_COLOURS[s], 'center', 900);
    text(ctx, `LONGEST ${l.longest}  ·  SHOTS ${l.shots}`, x, 294, 14, '#dfe6f3', 'center', 800);
    text(ctx, `${l.snappedAgainst} SNAPPED  ·  TACKLES ${l.tackles}`, x, 316, 14, '#dfe6f3', 'center', 800);
  });
  panel(ctx, 142, 344, 740, 42, 'rgba(255,210,58,0.15)', '#ffd23a');
  text(ctx, coachingNote(state), 512, 365, 14, '#ffe9a6', 'center', 800);
  if (state.humanSide >= 0) {
    const talks = talksFor(state, state.humanSide);
    for (const a of talkAreas()) {
      const t = talks[a.i];
      const on = state.talkChoice === a.i;
      panel(ctx, a.x, a.y, a.w, a.h, on ? 'rgba(255,210,58,0.25)' : 'rgba(255,255,255,0.07)', on ? '#ffd23a' : '#3a4566');
      text(ctx, `${a.i + 1}`, a.x + 20, a.y + 22, 20, '#ffd23a', 'center', 900);
      text(ctx, `"${t.label}"`, a.x + 40, a.y + 22, 15, '#ffffff', 'left', 900);
      t.lines.forEach((line, k) => text(ctx, `· ${line}`, a.x + 22, a.y + 50 + k * 19, 12, '#cfe8ff', 'left', 800));
    }
    text(ctx, 'TEAM TALK · PRESS 1 OR 2  ·  T FOR LIVE TACTICS  ·  B FOR SUBSTITUTION', 512, 534, 12.5, '#ffd23a', 'center', 900);
  }
  text(ctx, 'ENTER · SECOND HALF', 512, 566, 18, '#ffffff', 'center', 900);
  text(ctx, '16 CLUBS · 256 NAMED PLAYERS · 8 GROUNDS · 8 DERBIES · 4 FORMATIONS · 4 TACTICS · CUP + LEAGUE + SHOOTOUT', 512, 608, 11.5, '#9fb0cc', 'center', 800);
}

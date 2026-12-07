// Half time: the score, each side's thread report so far, one coaching note read from the ledger, and
// the team talk: two speeches with their price, 1 or 2 (or a click) to pick one.
import { panel, text, outlined, kitChip } from '../hud/hud-text.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';
import { talksFor } from '../match/half-time-talk.js';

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
  ctx.fillStyle = 'rgba(8,12,26,0.8)';
  ctx.fillRect(0, 0, 1024, 640);
  outlined(ctx, 'HALF TIME', 512, 110, 48, '#ffffff', '#000');
  const [a, b] = state.teams;
  panel(ctx, 212, 160, 600, 90, 'rgba(255,255,255,0.06)');
  kitChip(ctx, 232, 180, 18, 50, a.kit);
  text(ctx, a.club.short, 262, 205, 30, '#fff', 'left', 900);
  outlined(ctx, `${a.score} - ${b.score}`, 512, 205, 54, '#ffd23a', '#000');
  text(ctx, b.club.short, 762, 205, 30, '#fff', 'right', 900);
  kitChip(ctx, 774, 180, 18, 50, b.kit);
  [0, 1].forEach((s) => {
    const l = state.ledger[s];
    const x = s === 0 ? 300 : 724;
    text(ctx, `${l.stitches} STITCHES`, x, 290, 20, THREAD_COLOURS[s], 'center', 900);
    text(ctx, `LONGEST ${l.longest}`, x, 318, 16, '#dfe6f3', 'center', 800);
    text(ctx, `${l.snappedAgainst} SNAPPED`, x, 342, 16, '#dfe6f3', 'center', 800);
  });
  panel(ctx, 142, 352, 740, 40, 'rgba(255,210,58,0.15)', '#ffd23a');
  text(ctx, coachingNote(state), 512, 372, 14, '#ffe9a6', 'center', 800);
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
    text(ctx, 'TEAM TALK · 1 OR 2', 512, 534, 13, '#ffd23a', 'center', 900);
  }
  text(ctx, 'ENTER · SECOND HALF', 512, 566, 18, '#ffffff', 'center', 900);
}

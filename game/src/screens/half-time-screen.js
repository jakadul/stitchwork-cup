// Half time: the score, each side's thread report so far, and one coaching note read from the ledger.
import { panel, text, outlined, kitChip } from '../hud/hud-text.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';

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
  panel(ctx, 142, 400, 740, 56, 'rgba(255,210,58,0.15)', '#ffd23a');
  text(ctx, coachingNote(state), 512, 428, 15, '#ffe9a6', 'center', 800);
  text(ctx, 'CLICK OR ENTER · SECOND HALF', 512, 520, 18, '#ffffff', 'center', 900);
}

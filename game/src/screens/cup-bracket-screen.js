// The cup bracket: eight clubs down the left, the semi-finals and the final to the right, results filled
// in as rounds are played, the player's club picked out in gold.
import { panel, text, outlined, kitChip } from '../hud/hud-text.js';
import { clubById } from '../teams/clubs.js';
import { ROUND_NAMES, userOpponent } from '../cup/cup-draw.js';

export function drawCupBracket(ctx, cup) {
  ctx.fillStyle = '#0c1226';
  ctx.fillRect(0, 0, 1024, 640);
  outlined(ctx, 'THE STITCHWORK CUP', 512, 52, 38, '#ffd23a', '#000');
  const colX = [70, 380, 690];
  for (let r = 0; r < 3; r++) {
    text(ctx, ROUND_NAMES[r], colX[r] + 120, 92, 14, '#9fb0cc', 'center', 900);
    const line = cup.rounds[r];
    if (!line) continue;
    line.forEach((e, i) => {
      const slotH = 440 / line.length;
      const y = 110 + i * slotH + slotH / 2 - 17;
      const club = clubById(e.id);
      const res = cup.results[r]?.find((m) => m.a === e.id || m.b === e.id);
      const goals = res ? (res.a === e.id ? res.ga : res.gb) : '';
      const lost = res && res.winner !== e.id;
      const mine = e.id === cup.user;
      panel(ctx, colX[r], y, 240, 34, mine ? 'rgba(255,210,58,0.25)' : 'rgba(255,255,255,0.07)', mine ? '#ffd23a' : null);
      kitChip(ctx, colX[r] + 8, y + 6, 12, 22, club);
      text(ctx, club.name.toUpperCase(), colX[r] + 28, y + 17, 14, lost ? '#6d7891' : '#ffffff', 'left', 800);
      text(ctx, String(goals), colX[r] + 226, y + 17, 18, '#ffd23a', 'right', 900);
    });
  }
  if (cup.champion) {
    const c = clubById(cup.champion);
    panel(ctx, 690, 360, 240, 70, 'rgba(255,210,58,0.2)', '#ffd23a');
    text(ctx, 'CUP WINNERS', 810, 382, 14, '#ffd23a', 'center', 900);
    text(ctx, c.name.toUpperCase(), 810, 410, 20, '#ffffff', 'center', 900);
  }
  const opp = userOpponent(cup);
  const note = cup.champion ? (cup.champion === cup.user ? 'YOU WON THE CUP · ESC · TITLE' : 'ESC · TITLE') : cup.out ? 'KNOCKED OUT · ESC · TITLE' : `NEXT: ${ROUND_NAMES[cup.round]} v ${clubById(opp).name.toUpperCase()} · ENTER TO KICK OFF`;
  text(ctx, note, 512, 600, 17, '#ffffff', 'center', 900);
  text(ctx, 'A LEVEL TIE GOES TO THE SIDE THAT WOVE THE LONGEST THREAD', 512, 570, 13, '#9fb0cc', 'center', 800);
}

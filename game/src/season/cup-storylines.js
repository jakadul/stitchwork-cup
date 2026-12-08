// Cup storylines and compact bracket ladder: summarizes a club's cup path (QF -> SF -> FINAL)
// so full-time cards and pre-match headers show tournament stakes right alongside match stats.
import { panel, text } from '../hud/hud-text.js';
import { clubById } from '../teams/clubs.js';
import { ROUND_NAMES } from '../cup/cup-draw.js';

/** Builds compact round summary lines for a cup object or standalone cup match. */
export function cupLadderLines(state, cup) {
  const lines = [];
  if (cup && cup.results && cup.results.length) {
    cup.results.forEach((ties, r) => {
      const userTie = ties.find((t) => t.a === cup.user || t.b === cup.user);
      if (!userTie) return;
      const ca = clubById(userTie.a).short;
      const cb = clubById(userTie.b).short;
      lines.push({ round: ROUND_NAMES[r] ?? `R${r + 1}`, text: `${ca} ${userTie.ga}-${userTie.gb} ${cb}`, done: true });
    });
  }
  const [a, b] = state.teams;
  const stage = state.cupRound ?? 'SEMI-FINAL';
  lines.push({ round: stage, text: `${a.club.short} ${a.score}-${b.score} ${b.club.short}`, current: true });
  if (stage === 'QUARTER-FINAL') lines.push({ round: 'SEMI-FINAL', text: 'NEXT ROUND', pending: true });
  if (stage !== 'FINAL') lines.push({ round: 'FINAL', text: 'CUP FINAL · LOOM PARK', pending: true });
  return lines.slice(0, 3);
}

/** Renders a sleek horizontal cup progression bar inside the full-time screen. */
export function drawCupLadderStrip(ctx, state, cup, y = 266) {
  const steps = cupLadderLines(state, cup);
  const totalW = 680;
  const startX = 512 - totalW / 2;
  const cellW = Math.floor((totalW - 24) / steps.length);
  steps.forEach((st, i) => {
    const x = startX + i * (cellW + 12);
    const border = st.current ? '#ffd23a' : st.done ? '#5fe07a' : 'rgba(255,255,255,0.16)';
    const bg = st.current ? 'rgba(255,210,58,0.16)' : 'rgba(255,255,255,0.05)';
    panel(ctx, x, y, cellW, 24, bg, border);
    text(ctx, `${st.round}: ${st.text}`, x + cellW / 2, y + 12, 10.5, st.current ? '#ffd23a' : st.pending ? '#9fb0cc' : '#dfe6f3', 'center', 800);
  });
}

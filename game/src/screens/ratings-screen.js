// Player ratings: both sides' players with their rating, trait and the stitches they were part of,
// and the player of the match at the top.
import { panel, text, outlined } from '../hud/hud-text.js';
import { THREAD_COLOURS } from '../thread/thread-glow-draw.js';
import { rateSide } from '../stats/player-ratings.js';
import { manOfTheMatch } from '../stats/man-of-the-match.js';
import { involvement } from '../stats/pass-network.js';

function ratingColour(r) {
  return r >= 8 ? '#5dff7a' : r >= 6.5 ? '#ffffff' : r >= 5.5 ? '#ffd23a' : '#ff7a6a';
}

export function drawRatings(ctx, state, box = { x: 72, y: 96, w: 880, h: 400 }) {
  const motm = manOfTheMatch(state);
  if (motm) {
    panel(ctx, box.x, box.y, box.w, 44, 'rgba(255,210,58,0.18)', '#ffd23a');
    text(ctx, 'PLAYER OF THE MATCH', box.x + 16, box.y + 22, 13, '#ffd23a', 'left', 900);
    text(ctx, `${motm.p.name} · ${motm.club.short} · ${motm.why}`, box.x + 210, box.y + 22, 18, '#ffffff', 'left', 900);
    outlined(ctx, motm.rating.toFixed(1), box.x + box.w - 40, box.y + 23, 24, '#5dff7a', '#000');
  }
  const colW = box.w / 2 - 10;
  for (const side of [0, 1]) {
    const x = box.x + side * (colW + 20);
    const rows = rateSide(state, side).slice(0, 13);
    panel(ctx, x, box.y + 54, colW, box.h - 54, 'rgba(12,18,38,0.9)');
    text(ctx, state.teams[side].club.name.toUpperCase(), x + 14, box.y + 74, 15, THREAD_COLOURS[side], 'left', 900);
    text(ctx, 'STITCHES', x + colW - 54, box.y + 74, 9, '#9fb0cc', 'right', 900);
    text(ctx, 'RATING', x + colW - 14, box.y + 74, 9, '#9fb0cc', 'right', 900);
    rows.forEach(({ p, rating }, i) => {
      const y = box.y + 100 + i * 23;
      text(ctx, String(p.num), x + 26, y, 13, '#9fb0cc', 'right', 900);
      text(ctx, `${p.name}${p.captain ? ' (C)' : ''}${p.cameOn ? ` ↑${p.cameOn}'` : ''}`, x + 36, y, 13, p.sentOff ? '#ff7a6a' : '#ffffff', 'left', 800);
      if (p.trait) text(ctx, p.trait, x + colW - 120, y, 10, THREAD_COLOURS[side], 'left', 900);
      text(ctx, `${involvement(p)}`, x + colW - 54, y, 12, '#9fb0cc', 'right', 800);
      text(ctx, rating.toFixed(1), x + colW - 14, y, 15, ratingColour(rating), 'right', 900);
    });
  }
}

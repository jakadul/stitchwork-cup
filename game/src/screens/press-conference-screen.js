// The press room: the question in big type and two answer cards, each with the price printed under it.
// 1 or 2 (or a click) answers; after the answer the cards show which one was given and any fine.
import { panel, text, outlined } from '../hud/hud-text.js';

export function answerAreas() {
  return [0, 1].map((i) => ({ x: 132 + i * 400, y: 300, w: 360, h: 170, i }));
}

export function drawPressConference(ctx, press, clubName) {
  ctx.fillStyle = '#0b1022';
  ctx.fillRect(0, 0, 1024, 640);
  // A row of microphones and the sponsor board behind the manager's chair.
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(255,210,58,0.08)' : 'rgba(126,232,255,0.06)';
    ctx.fillRect(i * 74, 0, 74, 220);
  }
  for (let i = 0; i < 7; i++) {
    const x = 330 + i * 60;
    ctx.fillStyle = '#20263a';
    ctx.fillRect(x, 232, 6, 40);
    ctx.fillStyle = ['#e8432e', '#1f5fd1', '#ffd23a', '#2fae5b', '#7a4fd6', '#f08a24', '#dfe6f3'][i];
    ctx.beginPath();
    ctx.arc(x + 3, 228, 11, 0, Math.PI * 2);
    ctx.fill();
  }
  text(ctx, `PRESS CONFERENCE · ${clubName.toUpperCase()}`, 512, 50, 15, '#9fb0cc', 'center', 900);
  outlined(ctx, press.question, 512, 130, 26, '#ffffff', '#000');
  text(ctx, 'YOUR ANSWER SETS UP THE NEXT MATCH', 512, 176, 13, '#ffd23a', 'center', 900);
  for (const a of answerAreas()) {
    const ans = press.answers[a.i];
    const on = press.chosen === a.i;
    const off = press.chosen >= 0 && !on;
    panel(ctx, a.x, a.y, a.w, a.h, on ? 'rgba(255,210,58,0.25)' : off ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.07)', on ? '#ffd23a' : '#3a4566');
    text(ctx, String(a.i + 1), a.x + 26, a.y + 32, 26, '#ffd23a', 'center', 900);
    text(ctx, `"${ans.label}"`, a.x + 50, a.y + 32, 18, off ? '#6c7891' : '#ffffff', 'left', 900);
    ans.lines.forEach((line, k) => text(ctx, `· ${line}`, a.x + 24, a.y + 80 + k * 30, 14, off ? '#6c7891' : '#cfe8ff', 'left', 800));
  }
  if (press.chosen >= 0) {
    const note = press.fined ? 'THE LEAGUE FINES YOU 1 POINT FOR THE REMARKS.' : 'NOTED. THE EFFECT CARRIES INTO THE NEXT MATCH.';
    text(ctx, note, 512, 512, 15, press.fined ? '#ff7a6a' : '#5dff7a', 'center', 900);
    text(ctx, 'ENTER · BACK TO THE LEAGUE TABLE', 512, 580, 16, '#ffffff', 'center', 900);
  } else text(ctx, 'PRESS 1 OR 2 · OR CLICK AN ANSWER', 512, 580, 16, '#ffffff', 'center', 900);
}

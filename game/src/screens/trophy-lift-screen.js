// The cup is won: ticker tape in the winners' colours falls over the trophy, and underneath the final's
// score, who scored it and how long the thread was that won it.
import { text, outlined, panel } from '../hud/hud-text.js';
import { clubById } from '../teams/clubs.js';
import { drawTrophy } from '../view/trophy-draw.js';
import { makeRandom } from '../core/seeded-random.js';

function tickerTape(ctx, club, t, seed) {
  const rng = makeRandom(seed);
  const colours = [club.shirt, club.trim, '#ffd23a', '#ffffff'];
  for (let i = 0; i < 140; i++) {
    const x0 = rng.range(0, 1024);
    const speed = rng.range(40, 110);
    const y = (rng.range(0, 640) + t * speed) % 700 - 30;
    const x = x0 + Math.sin(t * 2 + i) * 12;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(t * 3 + i);
    ctx.fillStyle = colours[i % colours.length];
    ctx.fillRect(-4, -2, 8, 4);
    ctx.restore();
  }
}

export function drawTrophyLift(ctx, cup, t = 0) {
  const club = clubById(cup.champion);
  const g = ctx.createRadialGradient(512, 260, 40, 512, 300, 520);
  g.addColorStop(0, '#2a2f55');
  g.addColorStop(1, '#070a18');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 640);
  drawTrophy(ctx, 512, 420, 320, club, t);
  tickerTape(ctx, club, t, cup.seed);
  outlined(ctx, `${club.name.toUpperCase()} WIN THE CUP`, 512, 58, 38, '#ffd23a', '#000');
  const f = cup.final;
  if (f) {
    panel(ctx, 212, 452, 600, 120, 'rgba(10,14,30,0.85)', '#ffd23a');
    text(ctx, `THE FINAL · ${f.home} ${f.score} ${f.away}${f.onThread ? ' · WON ON THE LONGER THREAD' : ''}`, 512, 478, 17, '#ffffff', 'center', 900);
    text(ctx, f.scorers.length ? f.scorers.join(' · ') : 'NO SCORERS', 512, 508, 14, '#ffe9a6', 'center', 800);
    text(ctx, `LONGEST THREAD IN THE FINAL: ${f.longest} STITCHES`, 512, 540, 14, '#7ee8ff', 'center', 900);
  }
  text(ctx, 'ESC · TITLE', 512, 604, 15, '#ffffff', 'center', 900);
}

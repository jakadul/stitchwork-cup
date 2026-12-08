// Interactive shootout flow: drives penalty shootouts from the Title menu or tied Cup knockouts.
import { createShootout, resolveKick, stepShootout } from '../set-pieces/penalty-shootout.js';
import { drawShootout, shootoutHitAreas } from '../screens/shootout-screen.js';
import { unlockAudio } from '../audio/match-sounds.js';
import { SOUNDS } from '../audio/sound-palette.js';
import { CLUBS } from '../teams/clubs.js';
import { advanceCup } from '../cup/cup-draw.js';

export function openShootout(app, home = null, away = null, cupContext = null) {
  unlockAudio();
  const h = home ?? CLUBS[app.menu.home];
  const a = away ?? CLUBS[app.menu.away];
  app.shootout = createShootout(h, a, (Date.now() % 9973) + 17, cupContext);
  app.screen = 'shootout';
}

export function shootoutFrame(app, dt, draw, actions, clicks) {
  const so = app.shootout;
  if (!so) return void (app.screen = 'title');
  stepShootout(so, dt);
  const h = app.input.held;
  const once = (code) => h.has(code) && (h.delete(code), true);
  if (so.phase === 'aim') {
    for (let i = 0; i < 6; i++) {
      if (once(`Digit${i + 1}`)) {
        if (so.turn === 0) resolveKick(so, i);
        else if (i < 3) resolveKick(so, i);
      }
    }
    if (once('ArrowLeft')) {
      if (so.turn === 0) so.cursor = (so.cursor + 5) % 6;
      else so.keeperZone = (so.keeperZone + 2) % 3;
    }
    if (once('ArrowRight')) {
      if (so.turn === 0) so.cursor = (so.cursor + 1) % 6;
      else so.keeperZone = (so.keeperZone + 1) % 3;
    }
    if (actions.includes('confirm')) resolveKick(so, so.turn === 0 ? so.cursor : so.keeperZone);
    for (const c of clicks) {
      for (const a of shootoutHitAreas(so)) {
        if (c.x >= a.x && c.x <= a.x + a.w && c.y >= a.y && c.y <= a.y + a.h) {
          resolveKick(so, a.idx);
          break;
        }
      }
    }
  } else if (so.phase === 'done' && (actions.includes('confirm') || clicks.length)) {
    if (so.cupContext && app.cup) {
      const m = so.cupContext;
      const uLong = so.winner === 0 ? 99 : 0;
      const oLong = so.winner === 1 ? 99 : 0;
      advanceCup(app.cup, m.teams[0].score, m.teams[1].score, uLong, oLong);
      app.screen = 'cup';
    } else {
      openShootout(app, so.home, so.away);
    }
    return;
  }
  if (actions.includes('pause')) {
    app.screen = 'title';
    return;
  }
  if (so.phase === 'flight' && so.phaseT < dt * 1.5) {
    SOUNDS[so.lastOutcome === 'GOAL' ? 'goal' : 'kick']?.(0.8);
  }
  if (draw) drawShootout(app.ctx, so);
}

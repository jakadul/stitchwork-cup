// Chants: when a side strings four stitches together its fans start singing the club's name, and a
// home goal sets off the club song. The chant is drawn over the stand and heard as a low drone.
export function updateChant(state, dt) {
  const c = state.chant ?? (state.chant = { side: -1, text: '', level: 0 });
  const s = state.thread.stitches;
  const side = state.thread.side;
  let want = -1;
  if (side >= 0 && s >= 4) want = side;
  const joy = state.crowd.joy;
  if (joy[0] > 0.6) want = 0;
  else if (joy[1] > 0.6) want = 1;
  if (want >= 0) {
    if (c.side !== want) {
      c.side = want;
      const club = state.teams[want].club;
      c.text = joy[want] > 0.6 ? `${club.town.toUpperCase()} TILL WE DIE` : `${club.short}! ${club.short}! ${club.short}!`;
      state.sounds.push({ name: 'chant', strength: 1 });
    }
    c.level = Math.min(1, c.level + dt * 1.5);
  } else {
    c.level = Math.max(0, c.level - dt * 0.8);
    if (c.level === 0) c.side = -1;
  }
  return c;
}

/** Draws the chant as big faint words across the stand. */
export function drawChant(ctx, state) {
  const c = state.chant;
  if (!c || c.level <= 0.05 || c.side < 0) return;
  ctx.save();
  ctx.globalAlpha = c.level * 0.55;
  ctx.font = 'italic 900 30px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  const x = c.side === 0 ? 560 : 880;
  ctx.strokeText(c.text, x, 120);
  ctx.fillStyle = c.side === 0 ? '#ffd23a' : '#7ee8ff';
  ctx.fillText(c.text, x, 120);
  ctx.restore();
}

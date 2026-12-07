// Cards on the scoreboard: a small yellow or red card beside a club for each booking it has taken.
export function drawCardIcons(ctx, state, x, y, side) {
  const cards = (state.cards ?? []).filter((c) => c.side === side);
  cards.slice(0, 5).forEach((c, i) => {
    ctx.fillStyle = c.kind === 'red' ? '#e8202a' : '#ffd400';
    ctx.fillRect(x + i * 8, y, 6, 9);
    ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + i * 8, y, 6, 9);
  });
}

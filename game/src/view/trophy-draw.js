// The Stitchwork Cup itself: a two-handled silver-gilt cup on a dark plinth, ribbons in the winners'
// colours tied to both handles, a stitched band round the bowl and the engraved plate on the base.
// Drawn at any size from its centre-bottom point.

function gild(ctx, x, top, bottom) {
  const g = ctx.createLinearGradient(x - 60, top, x + 60, bottom);
  g.addColorStop(0, '#fff3b0');
  g.addColorStop(0.35, '#ffd23a');
  g.addColorStop(0.7, '#b8860b');
  g.addColorStop(1, '#ffe680');
  return g;
}

export function drawTrophy(ctx, x, y, size, club, t = 0) {
  const s = size / 300;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Plinth and plate.
  ctx.fillStyle = '#2a1d12';
  ctx.fillRect(-70, -40, 140, 40);
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(-62, -70, 124, 30);
  ctx.fillStyle = gild(ctx, 0, -66, -44);
  ctx.fillRect(-54, -64, 108, 18);
  ctx.fillStyle = '#3a2a1a';
  ctx.font = '900 9px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('STITCHWORK CUP', 0, -55);
  // Stem and bowl.
  const gold = gild(ctx, 0, -280, -70);
  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.moveTo(-34, -70);
  ctx.lineTo(34, -70);
  ctx.lineTo(12, -120);
  ctx.lineTo(-12, -120);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -124, 26, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-70, -270);
  ctx.bezierCurveTo(-74, -190, -40, -140, 0, -132);
  ctx.bezierCurveTo(40, -140, 74, -190, 70, -270);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff6c8';
  ctx.beginPath();
  ctx.ellipse(0, -270, 70, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a5a10';
  ctx.beginPath();
  ctx.ellipse(0, -270, 60, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Handles.
  ctx.strokeStyle = gold;
  ctx.lineWidth = 10;
  for (const d of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(d * 66, -250);
    ctx.bezierCurveTo(d * 120, -250, d * 116, -180, d * 50, -170);
    ctx.stroke();
  }
  // The stitched band round the bowl.
  ctx.strokeStyle = '#7a5a10';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(-64, -215);
  ctx.quadraticCurveTo(0, -200, 64, -215);
  ctx.stroke();
  ctx.setLineDash([]);
  // A glint that slides across the bowl.
  const gx = -60 + ((t * 40) % 160);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.ellipse(gx, -220, 6, 34, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Ribbons in the club's colours.
  if (club) {
    for (const d of [-1, 1]) {
      for (const [k, colour] of [[0, club.shirt], [1, club.trim]]) {
        ctx.fillStyle = colour;
        ctx.beginPath();
        const rx = d * (104 + k * 8);
        ctx.moveTo(rx, -214);
        ctx.quadraticCurveTo(rx + d * 18, -150 + Math.sin(t * 3 + k) * 6, rx + d * 6, -90);
        ctx.lineTo(rx + d * 18, -92);
        ctx.quadraticCurveTo(rx + d * 30, -150, rx + d * 12, -214);
        ctx.closePath();
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

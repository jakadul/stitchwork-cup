// The officials drawn among the players: the referee in black with a card held high when he books
// someone or an arm out for advantage, and the assistants on the touchlines with their flags.
import { project } from './broadcast-camera.js';
import { drawPlayer } from './player-figure-draw.js';

const REF_KIT = { shirt: '#151515', trim: '#e8e8e8', shorts: '#151515', socks: '#151515', pattern: 'plain', keeper: '#151515' };
const LINE_KIT = { shirt: '#f2d21b', trim: '#151515', shorts: '#151515', socks: '#151515', pattern: 'plain', keeper: '#f2d21b' };

function official(o, num) {
  return { ...o, num, name: '', skin: '#c99a73', hair: '#2a1d14', isKeeper: false, stun: 0, celebrate: null };
}

/** Sprites for the depth sort: [{y, draw}] */
export function officialSprites(ctx, cam, state) {
  const off = state.officials;
  if (!off) return [];
  const out = [{ y: off.ref.y, draw: () => drawReferee(ctx, cam, off.ref) }];
  for (const ln of off.lines) out.push({ y: ln.y, draw: () => drawAssistant(ctx, cam, ln) });
  return out;
}

function drawReferee(ctx, cam, ref) {
  drawPlayer(ctx, cam, official(ref, ''), REF_KIT);
  if (!ref.call) return;
  const top = project(cam, ref.x, ref.y, 2.35);
  const s = top.s;
  if (ref.card) {
    ctx.fillStyle = ref.card === 'red' ? '#e8202a' : '#ffd400';
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 1.5;
    ctx.fillRect(top.x + s * 0.12, top.y - s * 0.5, s * 0.32, s * 0.44);
    ctx.strokeRect(top.x + s * 0.12, top.y - s * 0.5, s * 0.32, s * 0.44);
  } else {
    // An arm out: pointing for the free kick, or both arms forward for advantage.
    ctx.strokeStyle = '#151515';
    ctx.lineWidth = Math.max(2, s * 0.13);
    ctx.beginPath();
    ctx.moveTo(top.x, top.y + s * 0.5);
    ctx.lineTo(top.x + s * 0.55, top.y + s * (ref.call === 'advantage' ? 0.45 : 0.15));
    ctx.stroke();
  }
}

function drawAssistant(ctx, cam, ln) {
  drawPlayer(ctx, cam, official(ln, ''), LINE_KIT);
  const hand = project(cam, ln.x + 0.25, ln.y, ln.flagUp ? 2.3 : 0.9);
  const s = hand.s;
  ctx.strokeStyle = '#222';
  ctx.lineWidth = Math.max(1, s * 0.05);
  ctx.beginPath();
  ctx.moveTo(hand.x, hand.y);
  ctx.lineTo(hand.x, hand.y - s * 0.55);
  ctx.stroke();
  // The chequered flag.
  const w = s * 0.32;
  const h = s * 0.24;
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      ctx.fillStyle = (i + j) % 2 ? '#ffd400' : '#e8202a';
      ctx.fillRect(hand.x + (i * w) / 2, hand.y - s * 0.55 + (j * h) / 2, w / 2, h / 2);
    }
  }
}

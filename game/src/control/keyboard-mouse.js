// Reads the keyboard and mouse into one input object the match reads each tick: held keys, the mouse
// position on the canvas, and a queue of one-shot actions (pass, shoot, press, switch, pause).

const ACTION_KEYS = {
  Space: 'pass',
  KeyF: 'shoot',
  KeyE: 'press',
  KeyV: 'slide',
  KeyB: 'sub',
  KeyT: 'tactics',
  KeyQ: 'switch',
  KeyR: 'onetwo',
  KeyX: 'feint',
  KeyC: 'chip',
  KeyG: 'cam',
  Escape: 'pause',
  KeyP: 'pause',
  Enter: 'confirm',
  KeyM: 'mute',
};

export function createInput(canvas) {
  const input = { held: new Set(), mouse: { x: 512, y: 400, inside: false }, actions: [], clicks: [] };
  const toCanvas = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * canvas.width, y: ((e.clientY - r.top) / r.height) * canvas.height };
  };
  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
    if (!e.repeat && ACTION_KEYS[e.code]) input.actions.push(ACTION_KEYS[e.code]);
    input.held.add(e.code);
  });
  window.addEventListener('keyup', (e) => input.held.delete(e.code));
  window.addEventListener('blur', () => input.held.clear());
  canvas.addEventListener('mousemove', (e) => {
    const p = toCanvas(e);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
    input.mouse.inside = true;
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('mousedown', (e) => {
    const p = toCanvas(e);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
    input.clicks.push({ x: p.x, y: p.y, button: e.button });
    input.actions.push(e.button === 2 ? 'shoot' : 'pass');
  });
  return input;
}

/** The movement the held keys ask for, in pitch axes: +x right (toward the away goal on screen), +y far side. */
export function heldDirection(input) {
  const h = input.held;
  let x = 0;
  let y = 0;
  if (h.has('KeyA') || h.has('ArrowLeft')) x -= 1;
  if (h.has('KeyD') || h.has('ArrowRight')) x += 1;
  if (h.has('KeyW') || h.has('ArrowUp')) y += 1;
  if (h.has('KeyS') || h.has('ArrowDown')) y -= 1;
  const l = Math.hypot(x, y);
  return l > 0 ? { x: x / l, y: y / l } : null;
}

export function sprintHeld(input) {
  return input.held.has('ShiftLeft') || input.held.has('ShiftRight');
}

export function takeActions(input) {
  const a = input.actions;
  input.actions = [];
  return a;
}

export function takeClicks(input) {
  const c = input.clicks;
  input.clicks = [];
  return c;
}

// The fixed-step loop: the match always advances in 1/60 s ticks however fast the screen refreshes,
// and only the last tick of each animation frame is drawn.
export const STEP = 1 / 60;

export function runLoop(frame) {
  let last = performance.now();
  let acc = 0;
  function loop(now) {
    acc += Math.min(0.1, (now - last) / 1000);
    last = now;
    const steps = Math.floor(acc / STEP);
    for (let i = 0; i < steps; i++) frame(STEP, i === steps - 1);
    acc -= steps * STEP;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

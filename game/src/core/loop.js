// The frame loop: the game always advances in whole fixed ticks, however fast or slow the screen redraws,
// so the physics is the same on every machine.

const LONGEST_FRAME = 0.1;   // seconds; a tab that was hidden resumes instead of fast-forwarding

export function runFixedLoop(tick, step, draw) {
  let last = performance.now();
  let owed = 0;
  function frame(now) {
    owed += Math.min(LONGEST_FRAME, (now - last) / 1000);
    last = now;
    while (owed >= tick) {
      step();
      owed -= tick;
    }
    draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

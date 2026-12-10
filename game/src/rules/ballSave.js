// Ball save: for a few seconds after a ball first scores, a drain costs nothing and the ball is served again.

export const BALL_SAVE_TIME = 12;
const GRACE_AFTER_SAVE = 2.5;

export function createBallSave() {
  return { waiting: false, timeLeft: 0 };
}

/** A new ball: the clock starts at its first switch, not while it sits on the plunger. */
export function readyBallSave(ballSave) {
  ballSave.waiting = true;
  ballSave.timeLeft = 0;
}

export function startBallSaveClock(ballSave, seconds = BALL_SAVE_TIME) {
  ballSave.waiting = false;
  ballSave.timeLeft = Math.max(ballSave.timeLeft, seconds);
}

export function ballSaveActive(ballSave) {
  return ballSave.waiting || ballSave.timeLeft > 0;
}

/** Spends the save: the returned ball gets a short grace so a second straight drain is still forgiven. */
export function useBallSave(ballSave) {
  ballSave.waiting = false;
  ballSave.timeLeft = Math.max(Math.min(ballSave.timeLeft, GRACE_AFTER_SAVE), 1.2);
}

export function cancelBallSave(ballSave) {
  ballSave.waiting = false;
  ballSave.timeLeft = 0;
}

export function tickBallSave(ballSave, dt) {
  if (ballSave.timeLeft > 0) ballSave.timeLeft = Math.max(0, ballSave.timeLeft - dt);
}

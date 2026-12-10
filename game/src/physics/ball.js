// The steel ball: its state, its motion under the table's slope, and its speed limit.

export const BALL_RADIUS = 13;
// With 1,920 physics substeps a second the fastest ball moves 1.4 units a substep, far less than its radius,
// so it can never pass through a wall between two substeps.
export const MAX_BALL_SPEED = 2600;
const TRAIL_LENGTH = 7;

export function createBall(id, x, y) {
  return {
    id, x, y, vx: 0, vy: 0, r: BALL_RADIUS,
    prevX: x, prevY: y,
    rail: null,      // set while the ball rides a ramp's wire rail
    heldBy: null,    // set while the observatory saucer holds it
    zones: {},       // which rollover sensors the ball is over, to trigger each once
    trail: [],
    roll: 0,         // rolling angle, for the reflection drawn on it
    idle: 0,         // seconds spent almost still, for the stuck-ball watchdog
    age: 0,
  };
}

export function ballSpeed(ball) {
  return Math.hypot(ball.vx, ball.vy);
}

/** One substep of motion: accelerate, cap the speed, move. */
export function integrateBall(ball, ax, ay, dt) {
  ball.vx += ax * dt;
  ball.vy += ay * dt;
  const speedSquared = ball.vx * ball.vx + ball.vy * ball.vy;
  if (speedSquared > MAX_BALL_SPEED * MAX_BALL_SPEED) {
    const scale = MAX_BALL_SPEED / Math.sqrt(speedSquared);
    ball.vx *= scale;
    ball.vy *= scale;
  }
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
}

/** Once a tick: remember where the ball was, for sensors that watch a line being crossed and for its trail. */
export function rememberBallPosition(ball, dt) {
  ball.prevX = ball.x;
  ball.prevY = ball.y;
  ball.trail.push(ball.x, ball.y);
  if (ball.trail.length > TRAIL_LENGTH * 2) ball.trail.splice(0, 2);
  ball.roll += (ball.vx * dt) / ball.r;
  ball.age += dt;
}

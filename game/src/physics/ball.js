// The steel ball: its state, its motion under the table's slope, and its speed limit.

export const BALL_RADIUS = 13;
// With 1,920 physics substeps a second the fastest ball moves 2 units a substep, far less than its radius,
// so it can never pass through a wall between two substeps.
export const MAX_BALL_SPEED = 3800;
const TRAIL_LENGTH = 7;
// The playfield slowly brakes a ball's spin about its upright axis.
const SPIN_FADE = 1.4;

export function createBall(id, x, y) {
  return {
    id, x, y, vx: 0, vy: 0, r: BALL_RADIUS,
    spin: 0,         // radians a second about the upright axis, picked up from every surface the ball rubs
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
  ball.spin -= ball.spin * SPIN_FADE * dt;
}

/** A gravity well: pulls the ball toward a point, harder the closer it is and not at all beyond `reach`. */
export function pullBallToward(ball, x, y, reach, strength, dt) {
  const dx = x - ball.x;
  const dy = y - ball.y;
  const distance = Math.hypot(dx, dy);
  if (distance >= reach || distance < 1) return;
  const pull = (strength * (1 - distance / reach) * dt) / distance;
  ball.vx += dx * pull;
  ball.vy += dy * pull;
}

/** Once a tick: remember where the ball was, for sensors that watch a line being crossed and for its trail. */
export function rememberBallPosition(ball, dt) {
  ball.prevX = ball.x;
  ball.prevY = ball.y;
  ball.trail.push(ball.x, ball.y);
  if (ball.trail.length > TRAIL_LENGTH * 2) ball.trail.splice(0, 2);
  ball.roll += (ball.vx / ball.r + ball.spin) * dt;
  ball.age += dt;
}

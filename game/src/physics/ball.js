// The steel ball: its state, its motion under the table's slope, its friction with the playfield, and its
// speed limit.
//
// The ball does not glide over the playfield, it rolls on it. Its roll is kept as the velocity that roll would
// carry it at; the difference between that and its real velocity is slip. A struck or bounced ball slips, and
// the playfield brakes it while its roll catches up; when the two agree the ball rolls, and a rolling sphere
// gains only 5/7 of the slope's pull. So a ball that rebounds against its own roll loses much of its speed
// and curves a little as it bites, which is the weight a real ball has.

export const BALL_RADIUS = 13;
// With 1,920 physics substeps a second the fastest ball moves 2 units a substep, far less than its radius,
// so it can never pass through a wall between two substeps.
export const MAX_BALL_SPEED = 3800;
const TRAIL_LENGTH = 7;
// The playfield slowly brakes a ball's spin about its upright axis.
const SPIN_FADE = 1.4;
// How hard the playfield brakes a slipping ball, in units a second squared. For a solid sphere the roll
// catches up 2.5 times as fast as the ball slows, so slip closes at 3.5 times this.
const SLIDE_BRAKE = 600;
const ROLL_CATCH_UP = 2.5;
const ROLLING_SHARE = 5 / 7;   // of the slope's pull that a rolling sphere keeps; the rest turns it
const ROLL_DRAG = 45;          // rolling resistance, units a second squared

export function createBall(id, x, y) {
  return {
    id, x, y, vx: 0, vy: 0, r: BALL_RADIUS,
    rollVx: 0, rollVy: 0,   // the velocity the ball's roll matches; equal to (vx, vy) when it is not slipping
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

/** Stops a ball dead, roll and spin included: for a ball that is caught, seated or lifted off the playfield. */
export function stopBall(ball) {
  ball.vx = 0;
  ball.vy = 0;
  ball.rollVx = 0;
  ball.rollVy = 0;
  ball.spin = 0;
}

/** The slope's pull and the playfield's friction over one substep. */
function accelerateBall(ball, ax, ay, dt) {
  const slipX = ball.vx - ball.rollVx;
  const slipY = ball.vy - ball.rollVy;
  const slip = Math.hypot(slipX, slipY);
  if (slip > (1 + ROLL_CATCH_UP) * SLIDE_BRAKE * dt) {
    // Slipping: friction pushes against the slip, slowing the ball and spinning its roll up toward it.
    const brake = (SLIDE_BRAKE * dt) / slip;
    ball.vx += ax * dt - slipX * brake;
    ball.vy += ay * dt - slipY * brake;
    ball.rollVx += slipX * brake * ROLL_CATCH_UP;
    ball.rollVy += slipY * brake * ROLL_CATCH_UP;
    return;
  }
  // Rolling: the last of the slip is shared out, then the ball gathers pace as a rolling sphere does.
  ball.vx += ax * dt * ROLLING_SHARE - slipX * (1 - ROLLING_SHARE);
  ball.vy += ay * dt * ROLLING_SHARE - slipY * (1 - ROLLING_SHARE);
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed > 0) {
    const keep = 1 - Math.min(1, (ROLL_DRAG * dt) / speed);
    ball.vx *= keep;
    ball.vy *= keep;
  }
  ball.rollVx = ball.vx;
  ball.rollVy = ball.vy;
}

/** One substep of motion: accelerate, cap the speed, move. */
export function integrateBall(ball, ax, ay, dt) {
  accelerateBall(ball, ax, ay, dt);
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
  ball.roll += (ball.rollVx / ball.r + ball.spin) * dt;
  ball.age += dt;
}

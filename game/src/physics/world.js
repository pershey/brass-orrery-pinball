// One tick of the table. Time advances in fixed 1/120 s ticks, each cut into 16 substeps (1,920 a second):
// flippers swing, balls move and collide in every substep, so a fast ball never skips past a wall or a bat.

import { integrateBall, rememberBallPosition, ballSpeed } from './ball.js';
import { bounceBallOffWall, bounceBallOffPoint, collideBallPair, GRIP } from './collide.js';
import { swingFlipper, strikeBallWithFlipper } from './flipper.js';
import { TABLE } from '../table/layout.js';
import { touchBumpers, coolBumpers } from '../table/bumpers.js';
import { coolSlingshots } from '../table/slingshots.js';
import { applyRampSlope, tryEnterRamp, rideRamp, coolRamps } from '../table/ramps.js';
import { watchOrbits, coolOrbits } from '../table/orbits.js';
import { updateDropTargets } from '../table/dropTargets.js';
import { pushSpinner, turnSpinner } from '../table/spinner.js';
import { watchLanes, coolLanes } from '../table/lanes.js';
import { catchInSaucer, updateSaucer } from '../table/saucer.js';
import { moveMoon, touchMoon } from '../table/moon.js';
import { catchInWormhole, updateWormhole } from '../table/wormhole.js';

export const TICK = 1 / 120;
export const SUBSTEPS = 16;
const POST_BOUNCE = 0.7;
const STUCK_AFTER = 4;

function moveBall(table, ball, dt) {
  if (ball.heldBy) return;
  if (ball.rail) {
    rideRamp(table, ball, dt);
    return;
  }
  for (const ramp of table.ramps) applyRampSlope(ramp, ball, dt);
  integrateBall(ball, 0, TABLE.gravity, dt);
  for (const wall of table.walls) {
    const impact = bounceBallOffWall(ball, wall);
    if (impact >= 0 && wall.onHit) wall.onHit(table, ball, impact);
  }
  for (const post of table.posts) bounceBallOffPoint(ball, post.x, post.y, post.r, POST_BOUNCE, GRIP.rubber);
  for (const flipper of table.flippers) strikeBallWithFlipper(ball, flipper);
  touchBumpers(table, ball);
  touchMoon(table, ball);
  if (catchInSaucer(table, ball, dt) || catchInWormhole(table, ball, dt)) return;
  for (const ramp of table.ramps) if (tryEnterRamp(table, ramp, ball)) return;
}

/** A ball that has sat still on the open table for seconds gets a small shove, and the event is reported. */
function watchForStuckBall(table, ball, dt) {
  const resting = ballSpeed(ball) < 12 && !ball.heldBy && !ball.rail && ball.x < table.plunger.left;
  const cradled = table.flippers.some((flipper) => flipper.pressed);
  ball.idle = resting && !cradled ? ball.idle + dt : 0;
  if (ball.idle < STUCK_AFTER) return;
  ball.idle = 0;
  ball.vx = table.rng.range(-220, 220);
  ball.vy = -260;
  table.events.push({ type: 'unstuck', x: ball.x, y: ball.y });
}

function removeLostBalls(table) {
  for (let i = table.balls.length - 1; i >= 0; i--) {
    const ball = table.balls[i];
    const escaped = !(ball.x > -30 && ball.x < TABLE.width + 30 && ball.y > -30);
    if (!escaped && ball.y < TABLE.drainY) continue;
    table.balls.splice(i, 1);
    table.events.push({ type: escaped ? 'escaped' : 'drain', x: ball.x, y: ball.y });
  }
}

export function stepWorld(table, dt = TICK) {
  for (const ball of table.balls) rememberBallPosition(ball, dt);
  moveMoon(table, dt);
  const substep = dt / SUBSTEPS;
  for (let s = 0; s < SUBSTEPS; s++) {
    for (const flipper of table.flippers) swingFlipper(flipper, substep);
    for (const ball of table.balls) moveBall(table, ball, substep);
    for (let i = 0; i < table.balls.length; i++) {
      for (let j = i + 1; j < table.balls.length; j++) {
        const a = table.balls[i];
        const b = table.balls[j];
        if (!a.rail && !b.rail && !a.heldBy && !b.heldBy) collideBallPair(a, b);
      }
    }
  }
  for (const ball of table.balls) {
    if (ball.rail || ball.heldBy) continue;
    pushSpinner(table, ball);
    watchOrbits(table, ball);
    watchLanes(table, ball);
    watchForStuckBall(table, ball, dt);
  }
  removeLostBalls(table);
  turnSpinner(table, dt);
  updateSaucer(table, dt);
  updateWormhole(table, dt);
  updateDropTargets(table, dt);
  coolBumpers(table, dt);
  coolSlingshots(table, dt);
  coolRamps(table, dt);
  coolOrbits(table, dt);
  coolLanes(table, dt);
  table.time += dt;
}

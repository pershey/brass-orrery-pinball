// The wormhole: a hole on the left of the table that swallows a ball and, a moment later, drops it out of the
// far mouth above the planet bumpers. Like the observatory saucer it is a gravity well: a slow ball passing
// close by is bent toward it.

import { pullBallToward, ballSpeed, stopBall } from '../physics/ball.js';
import { WORMHOLE_SPOTS } from './layout.js';

export const WELL = { reach: 58, strength: 9000 };
const CATCH_RADIUS = 12;
const CATCH_MAX_SPEED = 3400;   // a full shot from either flipper is swallowed
const TRANSIT_TIME = 0.75;
const REARM_DELAY = 0.8;

export function createWormhole() {
  return { ...WORMHOLE_SPOTS, r: 15, ball: null, transit: 0, rearm: 0, flash: 0, exitFlash: 0 };
}

/** Bends a nearby ball toward the mouth and swallows one that rolls over it. */
export function catchInWormhole(table, ball, dt) {
  const hole = table.wormhole;
  if (hole.ball || hole.rearm > 0) return false;
  pullBallToward(ball, hole.x, hole.y, WELL.reach, WELL.strength, dt);
  if (Math.hypot(ball.x - hole.x, ball.y - hole.y) > CATCH_RADIUS || ballSpeed(ball) > CATCH_MAX_SPEED) return false;
  hole.ball = ball;
  hole.transit = TRANSIT_TIME;
  hole.flash = 1;
  ball.heldBy = hole;
  ball.x = hole.x;
  ball.y = hole.y;
  stopBall(ball);
  ball.trail.length = 0;
  table.events.push({ type: 'wormhole', x: hole.x, y: hole.y });
  return true;
}

/** Counts the transit down, then drops the ball out of the far mouth. */
export function updateWormhole(table, dt) {
  const hole = table.wormhole;
  hole.rearm = Math.max(0, hole.rearm - dt);
  hole.flash = Math.max(0, hole.flash - dt * 1.5);
  hole.exitFlash = Math.max(0, hole.exitFlash - dt * 2);
  if (!hole.ball) return;
  hole.transit -= dt;
  if (hole.transit > 0) return;
  const ball = hole.ball;
  ball.heldBy = null;
  ball.x = hole.exitX;
  ball.y = hole.exitY;
  ball.prevX = ball.x;
  ball.prevY = ball.y;
  ball.vx = table.rng.range(-110, 110);
  ball.vy = 280;
  hole.ball = null;
  hole.rearm = REARM_DELAY;
  hole.exitFlash = 1;
  table.events.push({ type: 'warpOut', x: ball.x, y: ball.y });
}

// The observatory saucer: a hole that catches a ball, holds it while the rules pay out, then kicks it out
// toward the left flipper. A slow ball passing close by is drawn in.

import { pullBallToward, stopBall } from '../physics/ball.js';
import { SAUCER_SPOT } from './layout.js';
import { WELL } from './wormhole.js';

const CATCH_RADIUS = 12;
const CATCH_MAX_SPEED = 3400;   // the cup's backstop holds a full shot from either flipper
const EJECT_VELOCITY = [-250, 300];
const REARM_DELAY = 0.6;

export function createSaucer() {
  return { ...SAUCER_SPOT, r: 15, ball: null, holdFor: 0, rearm: 0, flash: 0 };
}

/** Bends a nearby ball toward the hole, as a gravity well does, and catches one that rolls over it slowly enough. */
export function catchInSaucer(table, ball, dt) {
  const saucer = table.saucer;
  if (saucer.ball || saucer.rearm > 0) return false;
  pullBallToward(ball, saucer.x, saucer.y, WELL.reach, WELL.strength, dt);
  if (Math.hypot(ball.x - saucer.x, ball.y - saucer.y) > CATCH_RADIUS) return false;
  if (Math.hypot(ball.vx, ball.vy) > CATCH_MAX_SPEED) return false;
  saucer.ball = ball;
  saucer.holdFor = 1.2;
  saucer.flash = 1;
  ball.heldBy = saucer;
  ball.x = saucer.x;
  ball.y = saucer.y;
  stopBall(ball);
  table.events.push({ type: 'saucer', x: saucer.x, y: saucer.y });
  return true;
}

/** Counts the hold down and kicks the ball out when it ends. */
export function updateSaucer(table, dt) {
  const saucer = table.saucer;
  saucer.rearm = Math.max(0, saucer.rearm - dt);
  saucer.flash = Math.max(0, saucer.flash - dt * 2);
  if (!saucer.ball) return;
  saucer.holdFor -= dt;
  if (saucer.holdFor > 0) return;
  const ball = saucer.ball;
  ball.heldBy = null;
  ball.vx = EJECT_VELOCITY[0];
  ball.vy = EJECT_VELOCITY[1];
  saucer.ball = null;
  saucer.rearm = REARM_DELAY;
  table.events.push({ type: 'saucerEject', x: saucer.x, y: saucer.y });
}

// A flipper: a tapered bat that swings about its pivot. The ball takes the speed of the spot it meets,
// so a hit near the tip is fast, a hit near the pivot is slow, and a raised flipper holds a ball still.

import { closestPointOnSegment } from './shapes.js';
import { bounceBallOffPoint, GRIP } from './collide.js';

export const FLIPPER_LENGTH = 84;
// The coil accelerates the bat, so a ball met early in the stroke is passed softly and one met late is hit hard.
const COIL = { pull: 2400, top: 36 };     // radians a second squared, and the fastest the bat turns: a 32 ms stroke
const SPRING = { pull: 500, top: 13 };    // the return spring is slower
const REST_DROOP = 0.48;
const RAISED_LIFT = 0.42;
const RUBBER_BOUNCE = 0.36;
// The rubber's hold on a ball rolling along a still bat: the share of its speed it gives up each second. With
// the slope pulling it on, the ball settles to a steady roll instead of racing off the tip.
const RUBBER_HOLD = 3;
// A ball rides the bat when it is this close to it and nears or leaves it this slowly. (The bat tapers, so a
// rolling ball skips along it a hair's breadth above the rubber more often than it touches.)
const RIDING_GAP = 1.5;
const ROLLING_TOUCH = 30;

const hit = { x: 0, y: 0, t: 0 };

export function createFlipper(side, pivotX, pivotY) {
  const left = side === 'left';
  return {
    side, pivotX, pivotY,
    length: FLIPPER_LENGTH,
    baseRadius: 10,
    tipRadius: 9,     // a blunt tip: the shot swings less from one moment to the next as the ball rolls off it
    rest: left ? REST_DROOP : Math.PI - REST_DROOP,
    raised: left ? -RAISED_LIFT : Math.PI + RAISED_LIFT,
    angle: left ? REST_DROOP : Math.PI - REST_DROOP,
    spin: 0,          // angular velocity this substep, radians a second
    pressed: false,
  };
}

/** Drives the flipper toward its raised or rest angle, speeding up until it meets the stop. */
export function swingFlipper(flipper, dt) {
  const drive = flipper.pressed ? COIL : SPRING;
  const target = flipper.pressed ? flipper.raised : flipper.rest;
  const gap = target - flipper.angle;
  if (gap === 0) {
    flipper.spin = 0;
    return;
  }
  const toward = Math.sign(gap);
  // A bat still turning the other way is stopped first, then driven.
  const speed = Math.min(drive.top, Math.max(0, flipper.spin * toward) + drive.pull * dt);
  flipper.angle = speed * dt >= Math.abs(gap) ? target : flipper.angle + speed * dt * toward;
  flipper.spin = speed * toward;
}

export function flipperTip(flipper, angle = flipper.angle) {
  return {
    x: flipper.pivotX + Math.cos(angle) * flipper.length,
    y: flipper.pivotY + Math.sin(angle) * flipper.length,
  };
}

/**
 * Collides the ball with the bat, giving it the velocity of the point of the bat it touches. A ball that only
 * rolls along a still bat sinks a little into its rubber, which holds it back: that gives the player time to aim.
 */
export function strikeBallWithFlipper(ball, flipper, dt) {
  const tipX = flipper.pivotX + Math.cos(flipper.angle) * flipper.length;
  const tipY = flipper.pivotY + Math.sin(flipper.angle) * flipper.length;
  closestPointOnSegment(flipper.pivotX, flipper.pivotY, tipX, tipY, ball.x, ball.y, hit);
  const radius = flipper.baseRadius + (flipper.tipRadius - flipper.baseRadius) * hit.t;
  const armX = hit.x - flipper.pivotX;
  const armY = hit.y - flipper.pivotY;
  const gapX = ball.x - hit.x;
  const gapY = ball.y - hit.y;
  const distance = Math.hypot(gapX, gapY) || 1;
  const approach = Math.abs(ball.vx * gapX + ball.vy * gapY) / distance;
  const riding = flipper.spin === 0 && distance - ball.r - radius < RIDING_GAP && approach < ROLLING_TOUCH;
  const impact = bounceBallOffPoint(ball, hit.x, hit.y, radius, RUBBER_BOUNCE, GRIP.rubber, -flipper.spin * armY, flipper.spin * armX);
  if (riding) {
    const keep = Math.exp(-RUBBER_HOLD * dt);
    ball.vx *= keep;
    ball.vy *= keep;
    ball.rollVx *= keep;
    ball.rollVy *= keep;
  }
  return impact;
}

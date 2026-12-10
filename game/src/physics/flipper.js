// A flipper: a tapered bat that swings about its pivot. The ball takes the speed of the spot it meets,
// so a hit near the tip is fast, a hit near the pivot is slow, and a raised flipper holds a ball still.

import { closestPointOnSegment } from './shapes.js';
import { bounceBallOffPoint } from './collide.js';

export const FLIPPER_LENGTH = 84;
const SWING_UP = 22;    // radians a second while the button is held: the full stroke takes 45 ms
const SWING_DOWN = 12;  // the return spring is slower
const REST_DROOP = 0.48;
const RAISED_LIFT = 0.52;
const RUBBER_BOUNCE = 0.28;

const hit = { x: 0, y: 0, t: 0 };

export function createFlipper(side, pivotX, pivotY) {
  const left = side === 'left';
  return {
    side, pivotX, pivotY,
    length: FLIPPER_LENGTH,
    baseRadius: 10,
    tipRadius: 6,
    rest: left ? REST_DROOP : Math.PI - REST_DROOP,
    raised: left ? -RAISED_LIFT : Math.PI + RAISED_LIFT,
    angle: left ? REST_DROOP : Math.PI - REST_DROOP,
    spin: 0,          // angular velocity this substep, radians a second
    pressed: false,
  };
}

/** Turns the flipper toward its raised or rest angle and records how fast it turned. */
export function swingFlipper(flipper, dt) {
  const target = flipper.pressed ? flipper.raised : flipper.rest;
  const rate = (flipper.pressed ? SWING_UP : SWING_DOWN) * dt;
  const gap = target - flipper.angle;
  const step = gap > rate ? rate : gap < -rate ? -rate : gap;
  flipper.angle += step;
  flipper.spin = step / dt;
}

export function flipperTip(flipper, angle = flipper.angle) {
  return {
    x: flipper.pivotX + Math.cos(angle) * flipper.length,
    y: flipper.pivotY + Math.sin(angle) * flipper.length,
  };
}

/** Collides the ball with the bat, giving it the velocity of the point of the bat it touches. */
export function strikeBallWithFlipper(ball, flipper) {
  const tipX = flipper.pivotX + Math.cos(flipper.angle) * flipper.length;
  const tipY = flipper.pivotY + Math.sin(flipper.angle) * flipper.length;
  closestPointOnSegment(flipper.pivotX, flipper.pivotY, tipX, tipY, ball.x, ball.y, hit);
  const radius = flipper.baseRadius + (flipper.tipRadius - flipper.baseRadius) * hit.t;
  const armX = hit.x - flipper.pivotX;
  const armY = hit.y - flipper.pivotY;
  return bounceBallOffPoint(ball, hit.x, hit.y, radius, RUBBER_BOUNCE, -flipper.spin * armY, flipper.spin * armX);
}

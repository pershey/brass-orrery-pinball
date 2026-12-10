// Ball collisions: against a point or round obstacle, against a wall, and ball against ball.
// A hit pushes the ball out of the obstacle and reflects the part of its velocity that points into it.

import { closestPointOnWall } from './shapes.js';

// Impacts slower than this do not bounce, so a ball can settle on a flipper and roll instead of buzzing.
const REST_SPEED = 55;
const BALL_TO_BALL_BOUNCE = 0.85;

const hit = { x: 0, y: 0, t: 0 };

/** The surface normal of the latest hit, pointing from the obstacle to the ball. */
export const lastNormal = { x: 0, y: -1 };

/**
 * Collides the ball with a round obstacle at (px, py) whose surface moves at (surfaceVx, surfaceVy).
 * Returns the closing speed of the impact, 0 for a resting touch, or -1 when they do not touch.
 */
export function bounceBallOffPoint(ball, px, py, radius, bounce, surfaceVx = 0, surfaceVy = 0) {
  const dx = ball.x - px;
  const dy = ball.y - py;
  const reach = ball.r + radius;
  const distanceSquared = dx * dx + dy * dy;
  if (distanceSquared >= reach * reach) return -1;
  const distance = Math.sqrt(distanceSquared);
  const nx = distance > 1e-6 ? dx / distance : 0;
  const ny = distance > 1e-6 ? dy / distance : -1;
  ball.x = px + nx * reach;
  ball.y = py + ny * reach;
  lastNormal.x = nx;
  lastNormal.y = ny;
  const closing = (ball.vx - surfaceVx) * nx + (ball.vy - surfaceVy) * ny;
  if (closing >= 0) return 0;
  const restitution = -closing > REST_SPEED ? bounce : 0;
  ball.vx -= (1 + restitution) * closing * nx;
  ball.vy -= (1 + restitution) * closing * ny;
  return -closing;
}

/** Collides the ball with a wall segment or arc. A one-way gate lets a ball through in its pass direction. */
export function bounceBallOffWall(ball, wall) {
  if (!wall.live) return -1;
  if (wall.passX !== undefined) {
    const side = (ball.x - wall.ax) * wall.passX + (ball.y - wall.ay) * wall.passY;
    if (side <= 0 || ball.vx * wall.passX + ball.vy * wall.passY > 0) return -1;
  }
  closestPointOnWall(wall, ball.x, ball.y, hit);
  return bounceBallOffPoint(ball, hit.x, hit.y, 0, wall.bounce);
}

/** Two balls of equal mass: separate them and exchange the velocity along the line between them. */
export function collideBallPair(a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const reach = a.r + b.r;
  const distanceSquared = dx * dx + dy * dy;
  if (distanceSquared >= reach * reach || distanceSquared === 0) return false;
  const distance = Math.sqrt(distanceSquared);
  const nx = dx / distance;
  const ny = dy / distance;
  const overlap = (reach - distance) / 2;
  a.x -= nx * overlap;
  a.y -= ny * overlap;
  b.x += nx * overlap;
  b.y += ny * overlap;
  const closing = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
  if (closing >= 0) return false;
  const impulse = (-(1 + BALL_TO_BALL_BOUNCE) * closing) / 2;
  a.vx -= impulse * nx;
  a.vy -= impulse * ny;
  b.vx += impulse * nx;
  b.vy += impulse * ny;
  return true;
}

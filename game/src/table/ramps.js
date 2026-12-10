// The two ramps. Each starts as a steep entry lane on the playfield: the ball has to climb it against the
// slope, and a ball that reaches the top is lifted onto a wire rail that carries it over the table and drops
// it into the inlane on the same side, feeding the flipper for the next shot.

import { RAMP_ROUTES, TABLE } from './layout.js';
import { stopBall } from '../physics/ball.js';

const ENTRY_SLOPE = 5000;    // extra downhill pull inside the entry lane, on top of the table's own slope
const ENTRY_HALF_WIDTH = 24;
// On the wire the ball coasts: it slows on the way up the table and gathers speed on the way back down.
const RAIL_PULL = 0.34;        // the share of the table's slope the nearly level wire has
const RAIL_SPEED = { least: 300, most: 1100, exit: 620 };

/** A smooth curve through the rail's control points (Catmull-Rom), with the distance along it at each sample. */
function smoothRail(points, samplesPerSpan = 10) {
  const samples = [];
  const at = (i) => points[Math.max(0, Math.min(points.length - 1, i))];
  for (let i = 0; i + 1 < points.length; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let s = 0; s < samplesPerSpan; s++) {
      const t = s / samplesPerSpan;
      const blend = (a, b, c, d) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
      samples.push({ x: blend(p0[0], p1[0], p2[0], p3[0]), y: blend(p0[1], p1[1], p2[1], p3[1]), at: 0 });
    }
  }
  const last = points[points.length - 1];
  samples.push({ x: last[0], y: last[1], at: 0 });
  for (let i = 1; i < samples.length; i++) {
    samples[i].at = samples[i - 1].at + Math.hypot(samples[i].x - samples[i - 1].x, samples[i].y - samples[i - 1].y);
  }
  return samples;
}

export function createRamps() {
  return ['left', 'right'].map((side) => {
    const route = RAMP_ROUTES[side];
    const length = Math.hypot(route.top[0] - route.mouth[0], route.top[1] - route.mouth[1]);
    const rail = smoothRail(route.rail);
    return {
      side,
      mouth: route.mouth,
      top: route.top,
      upX: (route.top[0] - route.mouth[0]) / length,
      upY: (route.top[1] - route.mouth[1]) / length,
      length,
      rail,
      railLength: rail[rail.length - 1].at,
      flash: 0,
      shots: 0,
    };
  });
}

/** How far up the entry lane the ball is, or -1 when it is not in the lane. */
function climbOnRamp(ramp, ball) {
  const dx = ball.x - ramp.mouth[0];
  const dy = ball.y - ramp.mouth[1];
  const along = dx * ramp.upX + dy * ramp.upY;
  const across = dx * -ramp.upY + dy * ramp.upX;
  if (along < 0 || along > ramp.length || Math.abs(across) > ENTRY_HALF_WIDTH) return -1;
  return along;
}

/** Inside an entry lane the ball is slowed as if it were climbing: only a firm shot makes the top. */
export function applyRampSlope(ramp, ball, dt) {
  if (climbOnRamp(ramp, ball) < 0) return;
  ball.vx -= ramp.upX * ENTRY_SLOPE * dt;
  ball.vy -= ramp.upY * ENTRY_SLOPE * dt;
}

/** A ball still moving up at the top of the entry lane is lifted onto the rail. */
export function tryEnterRamp(table, ramp, ball) {
  const climb = climbOnRamp(ramp, ball);
  if (climb < ramp.length - 8) return false;
  const climbSpeed = ball.vx * ramp.upX + ball.vy * ramp.upY;
  if (climbSpeed < 60) return false;
  ball.rail = { ramp, at: 0, speed: Math.min(RAIL_SPEED.most, Math.max(520, climbSpeed)) };
  stopBall(ball);
  ramp.flash = 1;
  ramp.shots++;
  table.events.push({ type: 'ramp', side: ramp.side, x: ramp.top[0], y: ramp.top[1] });
  return true;
}

/** The position a given distance along a rail. */
export function pointOnRail(ramp, distance, out) {
  const rail = ramp.rail;
  let i = 1;
  while (i < rail.length - 1 && rail[i].at < distance) i++;
  const a = rail[i - 1];
  const b = rail[i];
  const t = b.at > a.at ? Math.min(1, Math.max(0, (distance - a.at) / (b.at - a.at))) : 0;
  out.x = a.x + (b.x - a.x) * t;
  out.y = a.y + (b.y - a.y) * t;
  return out;
}

/** Rolls a ball along its rail under the table's slope and drops it back on the playfield at the end. */
export function rideRamp(table, ball, dt) {
  const ride = ball.rail;
  const fromY = ball.y;
  ride.at += ride.speed * dt;
  pointOnRail(ride.ramp, ride.at, ball);
  const downhill = (ball.y - fromY) / (ride.speed * dt);
  ride.speed = Math.min(RAIL_SPEED.most, Math.max(RAIL_SPEED.least, ride.speed + TABLE.gravity * RAIL_PULL * downhill * dt));
  if (ride.at < ride.ramp.railLength) return;
  ball.rail = null;
  // It comes off the wire already rolling.
  ball.vy = Math.min(ride.speed, RAIL_SPEED.exit);
  ball.rollVy = ball.vy;
  table.events.push({ type: 'rampReturn', side: ride.ramp.side, x: ball.x, y: ball.y });
}

export function coolRamps(table, dt) {
  for (const ramp of table.ramps) ramp.flash = Math.max(0, ramp.flash - dt * 2);
}

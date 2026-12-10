// The plunger and shooter lane: hold to pull the spring back, release to launch. A short pull drops the
// ball into the top lanes (the skill shot); a full pull sends it round the orbit to the left flipper.

import { createBall, ballSpeed, stopBall } from '../physics/ball.js';
import { SHOOTER_LANE } from './layout.js';

// The weakest pull just clears the lane; about 1,700 tops out in the lanes; from 1,800 up the ball rides the arch.
const MIN_LAUNCH = 1450;
const MAX_LAUNCH = 2050;
const AUTO_LAUNCH = 1950;
const FULL_PULL_TIME = 1.1;
const AUTO_DELAY = 0.55;

export function createPlunger() {
  return { ...SHOOTER_LANE, charge: 0, queued: 0, autoIn: 0, autoNext: false, kick: 0 };
}

/** The ball resting on the plunger, if there is one. */
export function ballOnPlunger(table) {
  const plunger = table.plunger;
  return table.balls.find((ball) => ball.x > plunger.left && ball.y > plunger.seatY - 40 && ballSpeed(ball) < 60) ?? null;
}

function shooterLaneBusy(table) {
  return table.balls.some((ball) => ball.x > table.plunger.left && ball.y > 380 && !ball.rail);
}

/** Asks for a ball in the shooter lane; `auto` launches it without the player. */
export function serveBall(table, auto = false) {
  table.plunger.queued++;
  if (auto) table.plunger.autoNext = true;
}

/** Seats a ball that came through the stargate on the plunger and fires it again. False when the lane is in use. */
export function relaunchBall(table, ball) {
  const plunger = table.plunger;
  if (plunger.queued > 0 || shooterLaneBusy(table)) return false;
  ball.x = plunger.x;
  ball.y = plunger.seatY - ball.r;
  stopBall(ball);
  plunger.autoIn = AUTO_DELAY;
  return true;
}

function launch(table, ball, speed) {
  ball.vy = -speed;
  ball.vx = 0;
  table.plunger.kick = 1;
  table.events.push({ type: 'launch', power: (speed - MIN_LAUNCH) / (MAX_LAUNCH - MIN_LAUNCH), x: ball.x, y: ball.y });
}

/** Feeds queued balls into the lane, charges the spring while `pulling`, and launches on release. */
export function updatePlunger(table, pulling, dt) {
  const plunger = table.plunger;
  plunger.kick = Math.max(0, plunger.kick - dt * 4);
  if (plunger.queued > 0 && !shooterLaneBusy(table)) {
    plunger.queued--;
    table.balls.push(createBall(table.nextBallId++, plunger.x, plunger.seatY - 12));
    if (plunger.autoNext) plunger.autoIn = AUTO_DELAY;
    if (plunger.queued === 0) plunger.autoNext = false;
    table.events.push({ type: 'served' });
  }
  const ball = ballOnPlunger(table);
  if (!ball) {
    plunger.charge = 0;
    return;
  }
  if (plunger.autoIn > 0) {
    plunger.autoIn -= dt;
    if (plunger.autoIn <= 0) launch(table, ball, AUTO_LAUNCH + table.rng.range(-60, 60));
    return;
  }
  if (pulling) {
    plunger.charge = Math.min(1, plunger.charge + dt / FULL_PULL_TIME);
  } else if (plunger.charge > 0) {
    launch(table, ball, MIN_LAUNCH + (MAX_LAUNCH - MIN_LAUNCH) * plunger.charge);
    plunger.charge = 0;
  }
}

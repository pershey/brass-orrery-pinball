// The orbit: the lane that runs up one side of the table, over the arch and down the other.
// A ball shot up either end at speed is an orbit shot.

import { ORBIT_GATES } from './layout.js';

const MIN_SHOT_SPEED = 320;
const REARM_DELAY = 0.8;

export function createOrbits() {
  return ['left', 'right'].map((side) => ({ side, ...ORBIT_GATES[side], y: ORBIT_GATES.y, rearm: 0, flash: 0, shots: 0 }));
}

/** Fires when the ball crosses an orbit lane's gate line going up the table. */
export function watchOrbits(table, ball) {
  for (const orbit of table.orbits) {
    if (orbit.rearm > 0) continue;
    if (ball.prevY <= orbit.y || ball.y > orbit.y) continue;
    if (ball.x < orbit.x0 || ball.x > orbit.x1 || ball.vy > -MIN_SHOT_SPEED) continue;
    orbit.rearm = REARM_DELAY;
    orbit.flash = 1;
    orbit.shots++;
    table.events.push({ type: 'orbit', side: orbit.side, x: ball.x, y: ball.y });
  }
}

export function coolOrbits(table, dt) {
  for (const orbit of table.orbits) {
    orbit.rearm = Math.max(0, orbit.rearm - dt);
    orbit.flash = Math.max(0, orbit.flash - dt * 2);
  }
}

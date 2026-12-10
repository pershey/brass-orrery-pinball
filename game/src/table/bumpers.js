// Pop bumpers, the three planets at the top of the table: a ball that touches one is thrown straight back out.

import { bounceBallOffPoint, lastNormal, GRIP } from '../physics/collide.js';
import { BUMPER_SPOTS } from './layout.js';

const BUMPER_RADIUS = 32;
const BUMPER_KICK = 1000;
const TRIGGER_SPEED = 30;

export function createBumpers() {
  return BUMPER_SPOTS.map((spot, index) => ({ ...spot, index, r: BUMPER_RADIUS, flash: 0, hits: 0 }));
}

/** Bounces the ball off any bumper it touches and fires the bumper's kick. */
export function touchBumpers(table, ball) {
  for (const bumper of table.bumpers) {
    const impact = bounceBallOffPoint(ball, bumper.x, bumper.y, bumper.r, 0.5, GRIP.rubber);
    if (impact < TRIGGER_SPEED) continue;
    const outward = ball.vx * lastNormal.x + ball.vy * lastNormal.y;
    const boost = Math.max(0, BUMPER_KICK - outward);
    // A little seeded scatter keeps two bumpers from juggling a ball along the same line for ever.
    const scatter = table.rng.range(-70, 70);
    ball.vx += lastNormal.x * boost - lastNormal.y * scatter;
    ball.vy += lastNormal.y * boost + lastNormal.x * scatter;
    bumper.flash = 1;
    bumper.hits++;
    table.events.push({ type: 'bumper', index: bumper.index, x: bumper.x, y: bumper.y });
  }
}

export function coolBumpers(table, dt) {
  for (const bumper of table.bumpers) bumper.flash = Math.max(0, bumper.flash - dt * 5);
}

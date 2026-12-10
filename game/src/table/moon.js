// The moon: a small steel sphere on an arm that circles the mission dial, as on a real orrery. It is the
// table's moving target. A ball that strikes it is knocked away, and the rules count the hit as a lunar phase.

import { bounceBallOffPoint, lastNormal, GRIP } from '../physics/collide.js';
import { MOON_ORBIT } from './layout.js';

const MOON_RADIUS = 12;
const MOON_KICK = 460;
const TRIGGER_SPEED = 1000;    // only a shot counts: a ball that merely rolls into the moon is nudged aside
const REARM_DELAY = 0.3;

export function createMoon() {
  const moon = { ...MOON_ORBIT, angle: -2.2, x: 0, y: 0, vx: 0, vy: 0, r: MOON_RADIUS, flash: 0, rearm: 0, hits: 0 };
  moveMoon({ moon }, 0);
  return moon;
}

/** Carries the moon along its orbit; its velocity is kept so a ball it runs into is pushed the right way. */
export function moveMoon(table, dt) {
  const moon = table.moon;
  const turn = (2 * Math.PI) / moon.period;
  moon.angle += turn * dt;
  moon.x = moon.cx + Math.cos(moon.angle) * moon.orbit;
  moon.y = moon.cy + Math.sin(moon.angle) * moon.orbit;
  moon.vx = -Math.sin(moon.angle) * moon.orbit * turn;
  moon.vy = Math.cos(moon.angle) * moon.orbit * turn;
  moon.flash = Math.max(0, moon.flash - dt * 3);
  moon.rearm = Math.max(0, moon.rearm - dt);
}

/** Bounces the ball off the moon; a firm hit is knocked away and reported. */
export function touchMoon(table, ball) {
  const moon = table.moon;
  const impact = bounceBallOffPoint(ball, moon.x, moon.y, moon.r, 0.6, GRIP.rubber, moon.vx, moon.vy);
  if (impact < TRIGGER_SPEED || moon.rearm > 0) return;
  const outward = ball.vx * lastNormal.x + ball.vy * lastNormal.y;
  const boost = Math.max(0, MOON_KICK - outward);
  ball.vx += lastNormal.x * boost;
  ball.vy += lastNormal.y * boost;
  moon.flash = 1;
  moon.rearm = REARM_DELAY;
  moon.hits++;
  table.events.push({ type: 'moon', x: moon.x, y: moon.y });
}

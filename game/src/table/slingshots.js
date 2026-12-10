// Slingshots: the two rubber triangles above the flippers. Their long face kicks a ball that hits it hard.

import { wallSegment } from '../physics/shapes.js';
import { lastNormal, GRIP } from '../physics/collide.js';
import { SHAPES } from './layout.js';

const SLING_KICK = 760;
const TRIGGER_SPEED = 110;

/** Adds each slingshot's three faces to the table's walls and returns the two kickers. */
export function createSlingshots(walls) {
  return ['left', 'right'].map((side) => {
    const [top, corner, tip] = side === 'left' ? SHAPES.leftSling : SHAPES.rightSling;
    const sling = { side, top, corner, tip, flash: 0 };
    walls.push(wallSegment(top[0], top[1], corner[0], corner[1]));
    walls.push(wallSegment(corner[0], corner[1], tip[0], tip[1]));
    walls.push(wallSegment(tip[0], tip[1], top[0], top[1], {
      bounce: 0.55,
      grip: GRIP.rubber,
      onHit(table, ball, impact) {
        if (impact < TRIGGER_SPEED) return;
        ball.vx += lastNormal.x * SLING_KICK;
        ball.vy += lastNormal.y * SLING_KICK;
        sling.flash = 1;
        table.events.push({ type: 'sling', side, x: ball.x, y: ball.y });
      },
    }));
    return sling;
  });
}

export function coolSlingshots(table, dt) {
  for (const sling of table.slings) sling.flash = Math.max(0, sling.flash - dt * 6);
}

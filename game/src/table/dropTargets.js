// The S-T-A-R drop target bank: each target falls when the ball touches it, and the bank stands back up
// a moment after the fourth has fallen.

import { wallSegment } from '../physics/shapes.js';
import { DROP_TARGET_ROW } from './layout.js';

const RESET_DELAY = 0.9;

/** Adds one wall a target to the table's walls and returns the bank. */
export function createDropTargets(walls) {
  const { y, xs, width, letters } = DROP_TARGET_ROW;
  const bank = { targets: [], resetIn: 0, completions: 0 };
  xs.forEach((x, index) => {
    const target = { index, x, y, width, letter: letters[index], down: false, wall: null };
    target.wall = wallSegment(x, y, x + width, y, {
      bounce: 0.35,
      onHit(table) {
        if (target.down) return;
        target.down = true;
        target.wall.live = false;
        table.events.push({ type: 'dropTarget', index, x: x + width / 2, y });
        if (bank.targets.every((each) => each.down)) {
          bank.resetIn = RESET_DELAY;
          bank.completions++;
          table.events.push({ type: 'dropBank', x: 302, y });
        }
      },
    });
    walls.push(target.wall);
    bank.targets.push(target);
  });
  return bank;
}

export function raiseDropTargets(bank) {
  for (const target of bank.targets) {
    target.down = false;
    target.wall.live = true;
  }
  bank.resetIn = 0;
}

export function countDownTargets(bank) {
  return bank.targets.filter((target) => target.down).length;
}

export function updateDropTargets(table, dt) {
  const bank = table.drops;
  if (bank.resetIn <= 0) return;
  bank.resetIn -= dt;
  if (bank.resetIn <= 0) raiseDropTargets(bank);
}

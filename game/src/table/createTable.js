// Assembles the table: its walls, its two flippers and every mechanism on it, ready for the physics to step.

import { createFlipper } from '../physics/flipper.js';
import { buildWalls, POSTS, FLIPPER_PIVOTS } from './layout.js';
import { createBumpers } from './bumpers.js';
import { createSlingshots } from './slingshots.js';
import { createRamps } from './ramps.js';
import { createOrbits } from './orbits.js';
import { createDropTargets } from './dropTargets.js';
import { createSpinner } from './spinner.js';
import { createLanes } from './lanes.js';
import { createSaucer } from './saucer.js';
import { createPlunger } from './plunger.js';
import { createMoon } from './moon.js';
import { createWormhole } from './wormhole.js';

export function createTable(rng) {
  const walls = buildWalls();
  return {
    rng,
    walls,
    posts: POSTS,
    flippers: [
      createFlipper('left', FLIPPER_PIVOTS.left[0], FLIPPER_PIVOTS.left[1]),
      createFlipper('right', FLIPPER_PIVOTS.right[0], FLIPPER_PIVOTS.right[1]),
    ],
    bumpers: createBumpers(),
    slings: createSlingshots(walls),
    ramps: createRamps(),
    orbits: createOrbits(),
    drops: createDropTargets(walls),
    spinner: createSpinner(),
    lanes: createLanes(),
    saucer: createSaucer(),
    plunger: createPlunger(),
    moon: createMoon(),
    wormhole: createWormhole(),
    balls: [],
    events: [],   // what the mechanisms report this tick; the rules read and clear it
    nextBallId: 1,
    time: 0,
  };
}

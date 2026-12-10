// A simple robot player: it plunges, and flips when a ball is about to reach a flipper. It picks a new aiming
// point along the bat after every flip, so its shots spread over the table. The soak test and the screenshot
// scenes use it to play the real game; a person plays better.

import { closestPointOnSegment } from '../physics/shapes.js';
import { flipperTip } from '../physics/flipper.js';
import { waitingToLaunch } from '../rules/game.js';

const LOOK_AHEAD = 0.02;   // seconds
const FLIP_HOLD = 0.16;

const spot = { x: 0, y: 0, t: 0 };

export function createAutoPlayer(rng) {
  return { rng, hold: { left: 0, right: 0 }, aim: { left: 45, right: 45 }, pull: 0, pullFor: 0 };
}

function ballReachesFlipper(player, flipper, ball) {
  const tip = flipperTip(flipper, flipper.rest);
  const aheadX = ball.x + ball.vx * LOOK_AHEAD;
  const aheadY = ball.y + ball.vy * LOOK_AHEAD;
  closestPointOnSegment(flipper.pivotX, flipper.pivotY, tip.x, tip.y, aheadX, aheadY, spot);
  const gap = Math.hypot(aheadX - spot.x, aheadY - spot.y) - ball.r - 8;
  return gap < 6 && spot.t * flipper.length >= player.aim[flipper.side] && aheadY < spot.y + 4 && ball.vy > -150;
}

/** Returns this tick's buttons for the game: { left, right, plunge, nudge, start }. */
export function autoPlay(player, game, dt) {
  const input = { left: false, right: false, plunge: false, nudge: false, start: game.phase === 'attract' || game.phase === 'over' };
  if (game.phase !== 'play') return input;

  for (const flipper of game.table.flippers) {
    const side = flipper.side;
    if (player.hold[side] > 0) {
      player.hold[side] -= dt;
      input[side] = true;
      continue;
    }
    for (const ball of game.table.balls) {
      if (ball.rail || ball.heldBy || !ballReachesFlipper(player, flipper, ball)) continue;
      input[side] = true;
      player.hold[side] = FLIP_HOLD;
      player.aim[side] = player.rng.range(24, 74);
      break;
    }
  }

  if (waitingToLaunch(game)) {
    if (player.pullFor <= 0) {
      player.pullFor = player.rng.range(0.35, 1.1);
      player.pull = 0;
    }
    player.pull += dt;
    input.plunge = player.pull < player.pullFor;
  } else {
    player.pullFor = 0;
  }
  return input;
}

// Warp awards: what a trip through the wormhole brings back. The awards come round in a fixed order, and one
// that would do nothing right now (relighting a light that is already lit) is skipped for the next that will.

import { BONUS_MAX_MULTIPLIER } from './bonus.js';

export const WARP_AWARDS = [
  { id: 'stardust', name: 'STARDUST', detail: 'A handful of points from the far side' },
  { id: 'stargate', name: 'STARGATE LIT', detail: 'The right outlane sends the ball back to the plunger' },
  { id: 'moon', name: 'MOON WAXES', detail: 'Two phases closer to the full moon' },
  { id: 'spinner', name: 'SPINNER LIT', detail: 'Ten times the value for ten seconds' },
  { id: 'bonusX', name: 'BONUS MULTIPLIER', detail: 'One more on the end-of-ball bonus' },
  { id: 'kickback', name: 'KICKBACK LIT', detail: 'The left outlane fires the ball back' },
];

function useful(game, award) {
  if (award.id === 'stargate') return !game.table.lanes.gateLit;
  if (award.id === 'kickback') return !game.table.lanes.kickbackLit;
  if (award.id === 'bonusX') return game.bonusX < BONUS_MAX_MULTIPLIER;
  return true;
}

/** The award the wormhole will give next, without taking it. */
export function nextWarpAward(game) {
  for (let step = 0; step < WARP_AWARDS.length; step++) {
    const award = WARP_AWARDS[(game.warps + step) % WARP_AWARDS.length];
    if (useful(game, award)) return award;
  }
  return WARP_AWARDS[0];
}

/** Takes the next award and moves the wheel past it. */
export function takeWarpAward(game) {
  const award = nextWarpAward(game);
  game.warps = WARP_AWARDS.indexOf(award) + 1;
  return award;
}

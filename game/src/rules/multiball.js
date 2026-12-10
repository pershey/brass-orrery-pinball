// Multiball: finishing the STAR drop targets lights LOCK at the saucer. Two locks, then a third shot to the
// saucer, start three-ball play, where both ramps score jackpots and three jackpots light the super jackpot.

import { POINTS } from './score.js';

export const LOCKS_TO_START = 3;
const JACKPOTS_FOR_SUPER = 3;
const JACKPOT_GROWTH = 10000;

export function createMultiball() {
  return { lockLit: false, locked: 0, active: false, jackpots: 0, jackpotValue: POINTS.jackpot, superLit: false, played: 0 };
}

export function lightLock(multiball) {
  if (multiball.active) return false;
  multiball.lockLit = true;
  return true;
}

/** A ball in the saucer while LOCK is lit. Returns true when this is the shot that starts multiball. */
export function lockBall(multiball) {
  multiball.locked++;
  if (multiball.locked >= LOCKS_TO_START) {
    multiball.active = true;
    multiball.lockLit = false;
    multiball.locked = 0;
    multiball.jackpots = 0;
    multiball.jackpotValue = POINTS.jackpot;
    multiball.superLit = false;
    multiball.played++;
    return true;
  }
  // After the second lock the saucer stays lit: the next shot starts multiball.
  multiball.lockLit = multiball.locked === LOCKS_TO_START - 1;
  return false;
}

/** A ramp during multiball: pays the jackpot, raises the next one, and lights the super after three. */
export function collectJackpot(multiball) {
  const value = multiball.jackpotValue;
  multiball.jackpots++;
  multiball.jackpotValue += JACKPOT_GROWTH;
  if (multiball.jackpots % JACKPOTS_FOR_SUPER === 0) multiball.superLit = true;
  return value;
}

export function collectSuperJackpot(multiball) {
  multiball.superLit = false;
  return POINTS.superJackpot;
}

export function endMultiball(multiball) {
  multiball.active = false;
  multiball.superLit = false;
}

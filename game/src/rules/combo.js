// Combos: ramps and orbits shot one after another, each within five seconds of the last and each a different
// shot from the one before, multiply their value up to five times. Control is what keeps a chain alive.

export const COMBO_WINDOW = 5;
export const COMBO_MAX = 5;

export function createCombo() {
  return { chain: 0, timeLeft: 0, lastShot: null, best: 0 };
}

/** Registers a ramp or orbit shot and returns the multiplier it earns. */
export function registerComboShot(combo, shotId) {
  if (combo.timeLeft > 0 && shotId !== combo.lastShot) combo.chain = Math.min(COMBO_MAX, combo.chain + 1);
  else if (combo.timeLeft <= 0) combo.chain = 1;
  combo.lastShot = shotId;
  combo.timeLeft = COMBO_WINDOW;
  combo.best = Math.max(combo.best, combo.chain);
  return combo.chain;
}

export function tickCombo(combo, dt) {
  if (combo.timeLeft <= 0) return;
  combo.timeLeft -= dt;
  if (combo.timeLeft <= 0) {
    combo.chain = 0;
    combo.lastShot = null;
  }
}

export function resetCombo(combo) {
  combo.chain = 0;
  combo.timeLeft = 0;
  combo.lastShot = null;
}

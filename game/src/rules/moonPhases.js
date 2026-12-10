// The moon's phases: every hit on the orbiting moon waxes it one phase. The eighth makes a full moon, which
// pays out and starts Moonlight: every score on the table is doubled until it fades.

export const PHASES_TO_FULL = 8;
export const MOONLIGHT_TIME = 25;

export function createMoonPhases() {
  return { phase: 0, moonlight: 0, fullMoons: 0 };
}

/** Waxes the moon by `phases`. Returns true when that makes it full, which starts Moonlight and a new cycle. */
export function waxMoon(moon, phases = 1) {
  moon.phase += phases;
  if (moon.phase < PHASES_TO_FULL) return false;
  moon.phase = 0;
  moon.fullMoons++;
  moon.moonlight = MOONLIGHT_TIME;
  return true;
}

/** Runs the Moonlight clock and returns the playfield multiplier for this tick. */
export function tickMoonPhases(moon, dt) {
  moon.moonlight = Math.max(0, moon.moonlight - dt);
  return moon.moonlight > 0 ? 2 : 1;
}

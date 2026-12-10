// End-of-ball bonus: what the ball did, added up and multiplied by the bonus multiplier the top lanes built.

export const BONUS_MAX_MULTIPLIER = 6;

const BONUS_VALUES = [
  ['ramps', 'RAMPS', 2500],
  ['orbits', 'ORBITS', 2000],
  ['targets', 'STAR TARGETS', 750],
  ['bumpers', 'PLANET HITS', 150],
  ['moons', 'MOON HITS', 1000],
  ['warps', 'WORMHOLES', 3000],
  ['missions', 'MISSIONS', 10000],
];

export function createBallCounts() {
  return { ramps: 0, orbits: 0, targets: 0, bumpers: 0, moons: 0, warps: 0, missions: 0 };
}

/** The bonus as lines for the display and a total. A tilted ball earns none. */
export function countBonus(counts, multiplier, tilted) {
  const lines = BONUS_VALUES
    .filter(([key]) => counts[key] > 0)
    .map(([key, label, value]) => ({ label, count: counts[key], points: counts[key] * value }));
  const subtotal = lines.reduce((sum, line) => sum + line.points, 0);
  return { lines, multiplier, subtotal, total: tilted ? 0 : subtotal * multiplier, tilted };
}

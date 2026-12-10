// The high score table, kept in the browser's local storage when it allows one.

const STORAGE_KEY = 'brass-orrery.high-scores.v2';
const TABLE_SIZE = 5;
const HOUSE_SCORES = [
  { name: 'MERIDIAN', score: 12000000 },
  { name: 'PERIHELION', score: 7500000 },
  { name: 'SOLSTICE', score: 4000000 },
  { name: 'EQUINOX', score: 2000000 },
  { name: 'APPRENTICE', score: 750000 },
];

function storage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export function loadHighScores() {
  try {
    const saved = JSON.parse(storage()?.getItem(STORAGE_KEY) ?? 'null');
    if (Array.isArray(saved) && saved.every((row) => typeof row?.name === 'string' && Number.isFinite(row?.score))) {
      return saved.slice(0, TABLE_SIZE);
    }
  } catch {
    // A blocked or corrupt store falls back to the house scores.
  }
  return HOUSE_SCORES.map((row) => ({ ...row }));
}

/**
 * Adds a finished game's score. Returns its place (0 is first) or -1 when it did not make the table.
 * A game the robot played is shown on the table but never saved (`keep` false).
 */
export function recordHighScore(scores, score, keep = true) {
  const place = scores.findIndex((row) => score > row.score);
  if (place < 0 && scores.length >= TABLE_SIZE) return -1;
  const at = place < 0 ? scores.length : place;
  scores.splice(at, 0, { name: keep ? 'YOU' : 'ROBOT', score });
  scores.length = Math.min(scores.length, TABLE_SIZE);
  if (!keep) return at;
  try {
    storage()?.setItem(STORAGE_KEY, JSON.stringify(scores));
  } catch {
    // Playing without storage is fine: the table lasts for the session.
  }
  return at;
}

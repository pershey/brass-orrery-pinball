// The high score table, kept in the browser's local storage when it allows one.

const STORAGE_KEY = 'brass-orrery.high-scores.v2';
const NAME_KEY = 'brass-orrery.player-name.v1';
export const NAME_LENGTH = 10;
const ANONYMOUS = 'YOU';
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
  scores.splice(at, 0, { name: keep ? loadPlayerName() : 'ROBOT', score });
  scores.length = Math.min(scores.length, TABLE_SIZE);
  if (keep) save(STORAGE_KEY, JSON.stringify(scores));
  return at;
}

function save(key, value) {
  try {
    storage()?.setItem(key, value);
  } catch {
    // Playing without storage is fine: the table lasts for the session.
  }
}

/** The name the player last signed a score with, or YOU before they have signed one. */
export function loadPlayerName() {
  try {
    const name = storage()?.getItem(NAME_KEY);
    if (typeof name === 'string' && /^[A-Z0-9]{1,10}$/.test(name)) return name;
  } catch {
    // No storage, no remembered name.
  }
  return ANONYMOUS;
}

/** Signs the score at `place` with what the player has typed so far, and remembers the name for next time. */
export function signHighScore(scores, place, typed) {
  const name = typed.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, NAME_LENGTH);
  scores[place].name = name || ANONYMOUS;
  save(STORAGE_KEY, JSON.stringify(scores));
  if (name) save(NAME_KEY, name);
  return name;
}

// The scoreboard: what each switch is worth, the running score, the callout on the display and the point
// values that pop up over the table where they were earned.

export const POINTS = {
  bumper: 300,
  sling: 110,
  spin: 150,
  spinLit: 1500,
  topLane: 1000,
  topLanesComplete: 5000,
  inlane: 1000,
  outlane: 5000,
  kickback: 2500,
  ramp: 10000,
  orbit: 7500,
  dropTarget: 2500,
  dropBank: 25000,
  saucer: 5000,
  lock: 15000,
  skillShot: 25000,
  jackpot: 60000,
  superJackpot: 250000,
  alignmentShot: 75000,
};

const POPUP_LIFE = 1.1;
const CALLOUT_LIFE = 2.6;

export function createScoreboard() {
  return { score: 0, callout: null, popups: [] };
}

export function formatScore(points) {
  return Math.round(points).toLocaleString('en-US');
}

/** Adds points and, for anything worth reading, floats the value over the spot that earned it. */
export function awardPoints(board, points, at = null, label = null) {
  board.score += points;
  if (at && points >= 1000) {
    board.popups.push({ text: label ?? `+${formatScore(points)}`, x: at.x, y: at.y, age: 0, big: points >= 25000 });
    if (board.popups.length > 14) board.popups.shift();
  }
}

/** Puts a headline (and a second line) on the display for a couple of seconds. */
export function announce(board, text, detail = '') {
  board.callout = { text, detail, age: 0 };
}

export function tickScoreboard(board, dt) {
  for (const popup of board.popups) popup.age += dt;
  while (board.popups.length > 0 && board.popups[0].age > POPUP_LIFE) board.popups.shift();
  if (board.callout && (board.callout.age += dt) > CALLOUT_LIFE) board.callout = null;
}

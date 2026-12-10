// Nudging and tilt: a nudge shoves every ball a little, which can save one from an outlane, but three nudges
// in quick succession tilt the table: the flippers die and the ball's bonus is lost.

const NUDGE_PUSH = 190;
const WARNING_FADE = 3.5;   // seconds for one warning to wear off
const WARNINGS_TO_TILT = 3;

export function createTilt() {
  return { warnings: 0, fade: 0, tilted: false, shake: 0 };
}

/** Shoves the balls up and to one side. Returns 'warning', 'tilt' or null. */
export function nudgeTable(tilt, table, direction) {
  if (tilt.tilted) return null;
  tilt.shake = 1;
  for (const ball of table.balls) {
    if (ball.rail || ball.heldBy) continue;
    ball.vx += direction * NUDGE_PUSH;
    ball.vy -= NUDGE_PUSH * 0.6;
  }
  tilt.warnings++;
  tilt.fade = WARNING_FADE;
  if (tilt.warnings >= WARNINGS_TO_TILT) {
    tilt.tilted = true;
    return 'tilt';
  }
  return tilt.warnings > 1 ? 'warning' : null;
}

export function tickTilt(tilt, dt) {
  tilt.shake = Math.max(0, tilt.shake - dt * 5);
  if (tilt.warnings === 0 || tilt.tilted) return;
  tilt.fade -= dt;
  if (tilt.fade <= 0) {
    tilt.warnings--;
    tilt.fade = WARNING_FADE;
  }
}

export function clearTilt(tilt) {
  tilt.warnings = 0;
  tilt.fade = 0;
  tilt.tilted = false;
}

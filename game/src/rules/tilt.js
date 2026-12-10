// Nudging and tilt: a nudge shoves every ball a little, which can save one from an outlane, but three nudges
// in quick succession tilt the table: the flippers die and the ball's bonus is lost. The table can be hit from
// the left, from the right or from below, so which way to nudge is the player's call.

const NUDGE_PUSH = 190;
const WARNING_FADE = 3.5;   // seconds for one warning to wear off
const WARNINGS_TO_TILT = 3;

export function createTilt() {
  return { warnings: 0, fade: 0, tilted: false, shake: 0 };
}

/** What each nudge does to a ball: a shove from one side throws it across and a little up; one from below, up. */
const NUDGE_WAYS = { left: [1, -0.6], right: [-1, -0.6], up: [0, -1.15] };

/** Shoves the balls the way the table was hit ('left', 'right' or 'up'). Returns 'warning', 'tilt' or null. */
export function nudgeTable(tilt, table, way) {
  if (tilt.tilted) return null;
  const [across, along] = NUDGE_WAYS[way] ?? NUDGE_WAYS.up;
  tilt.shake = 1;
  for (const ball of table.balls) {
    if (ball.rail || ball.heldBy) continue;
    ball.vx += across * NUDGE_PUSH;
    ball.vy += along * NUDGE_PUSH;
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

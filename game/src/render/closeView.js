// The close view: the table fills the window from edge to edge and a camera follows the lowest ball down to
// the flippers, with the score, the headline of the moment and the shot to make on one bar across the top.
// V switches between it and the cabinet view; index.html?view=close starts in it.

import { TABLE } from '../table/layout.js';
import { BALLS_PER_GAME } from '../rules/game.js';
import { formatScore } from '../rules/score.js';
import { PHASES_TO_FULL } from '../rules/moonPhases.js';
import { SCREEN } from './view.js';
import { COLORS } from './palette.js';
import { drawLabel, withAlpha } from './brush.js';
import { drawSevenSegment } from './sevenSegment.js';
import { drawLogEntry } from './effects.js';

export const CLOSE_ZOOM = SCREEN.width / TABLE.width;
const WINDOW_HEIGHT = SCREEN.height / CLOSE_ZOOM;   // how much of the table's length the window shows
const LOWEST_TOP = TABLE.height - WINDOW_HEIGHT;
const BAR_HEIGHT = 76;
const BALL_FROM_TOP = 250;                          // where in the window the followed ball is held
const CAMERA_SPEED = 7;
const FLIPPER_ZONE = 780;                           // below this the window does not lead a rising ball
const LOG_ZOOM = 1.8;
const LOG_AT = 180;                                 // the logbook line's height on the stage

/** The top edge the window wants: on the lowest free ball, led by its fall; at the flippers when there is none. */
export function cameraTarget(game) {
  let lowest = null;
  for (const ball of game.table.balls) {
    if (ball.heldBy) continue;
    if (!lowest || ball.y > lowest.y) lowest = ball;
  }
  if (!lowest) return LOWEST_TOP;
  // A ball just struck stays in view with the flippers that struck it; higher up the window runs ahead of it.
  const lead = Math.max(lowest.y > FLIPPER_ZONE ? 0 : -60, Math.min(120, lowest.vy * 0.2));
  return Math.max(0, Math.min(LOWEST_TOP, lowest.y - BALL_FROM_TOP + lead));
}

/** Moves the renderer's camera toward its target by the game time that passed; a new camera starts on it. */
export function followBall(renderer, game) {
  const target = cameraTarget(game);
  const passed = Math.max(0, Math.min(0.1, game.time - (renderer.cameraTime ?? game.time)));
  renderer.cameraTime = game.time;
  if (renderer.cameraTop === null || renderer.cameraTop === undefined) renderer.cameraTop = target;
  else renderer.cameraTop += (target - renderer.cameraTop) * (1 - Math.exp(-passed * CAMERA_SPEED));
  return renderer.cameraTop;
}

/** The night behind the table, where the cabinet's wood would be: it shows past the table's rounded shoulders. */
export function paintNight(ctx) {
  const night = ctx.createLinearGradient(0, 0, 0, SCREEN.height);
  night.addColorStop(0, COLORS.night);
  night.addColorStop(1, '#1a0f33');
  ctx.fillStyle = night;
  ctx.fillRect(0, 0, SCREEN.width, SCREEN.height);
}

/** The logbook's line stays under the score bar wherever the camera is, smaller than the table is drawn. */
export function drawLogLine(ctx, entry) {
  if (!entry) return;
  ctx.save();
  ctx.translate(SCREEN.width / 2 - 302 * LOG_ZOOM, LOG_AT - 536 * LOG_ZOOM);
  ctx.scale(LOG_ZOOM, LOG_ZOOM);
  drawLogEntry(ctx, entry);
  ctx.restore();
}

/** The bar across the top: score, headline, counters, and the first lit shot with what it pays. */
export function drawScoreBar(ctx, game, litShots) {
  const bar = ctx.createLinearGradient(0, 0, 0, BAR_HEIGHT);
  bar.addColorStop(0, 'rgba(4,6,22,0.94)');
  bar.addColorStop(1, 'rgba(10,14,48,0.86)');
  ctx.fillStyle = bar;
  ctx.fillRect(0, 0, SCREEN.width, BAR_HEIGHT);
  ctx.fillStyle = withAlpha(COLORS.brass, 0.9);
  ctx.fillRect(0, BAR_HEIGHT - 3, SCREEN.width, 3);

  drawLabel(ctx, 'SCORE', 28, 20, 13, COLORS.dim, { align: 'left', spacing: 4 });
  drawSevenSegment(ctx, formatScore(game.board.score), 420, 22, 44, COLORS.amber);

  const ball = game.phase === 'attract' ? '-' : `${Math.min(game.ball, BALLS_PER_GAME)}/${BALLS_PER_GAME}`;
  const moon = game.moon.moonlight > 0 && game.phase === 'play' ? 'MOONLIGHT 2X' : `MOON ${game.moon.phase}/${PHASES_TO_FULL}`;
  drawLabel(ctx, `BALL ${ball}  ·  BONUS ${game.bonusX}X  ·  ${moon}`, 460, 52, 17, COLORS.ink, { align: 'left', spacing: 1.5 });

  const headline = game.board.callout?.text ?? (game.multiball.active ? 'MULTIBALL' : 'BRASS ORRERY');
  drawLabel(ctx, headline, 460, 23, 26, COLORS.brassLight, { align: 'left', spacing: 3 });

  const next = litShots[0];
  if (next) {
    drawLabel(ctx, 'SHOOT', SCREEN.width - 28, 20, 13, COLORS.dim, { align: 'right', spacing: 4 });
    drawLabel(ctx, `${next.shot}  ·  ${next.why}${next.value ? `  ${next.value}` : ''}`, SCREEN.width - 28, 50, 22, next.color, { align: 'right', spacing: 1.5 });
  }
}

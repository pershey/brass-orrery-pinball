// The left panel: the score in seven-segment digits, the ball and bonus counters, the callout that says what
// just happened, the combo clock and the status lamps.

import { formatScore } from '../rules/score.js';
import { BALLS_PER_GAME } from '../rules/game.js';
import { COMBO_WINDOW } from '../rules/combo.js';
import { ballSaveActive } from '../rules/ballSave.js';
import { activeMission } from '../rules/missions.js';
import { LEFT_PANEL } from './view.js';
import { COLORS, FONTS } from './palette.js';
import { drawLabel, withAlpha, roundedRect, blink } from './brush.js';
import { drawSevenSegment } from './sevenSegment.js';

const X = LEFT_PANEL.x + 34;
const WIDTH = LEFT_PANEL.width - 68;

function drawGlass(ctx, y, height) {
  roundedRect(ctx, X, y, WIDTH, height, 10);
  ctx.fillStyle = COLORS.glass;
  ctx.fill();
  ctx.strokeStyle = withAlpha(COLORS.brass, 0.7);
  ctx.lineWidth = 2;
  ctx.stroke();
}

/** Breaks text into lines no wider than `maxWidth` at the current font. */
function wrapText(ctx, text, maxWidth) {
  const lines = [];
  let line = '';
  for (const word of text.split(' ')) {
    const longer = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(longer).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = longer;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawScore(ctx, game) {
  drawGlass(ctx, 222, 126);
  drawLabel(ctx, 'SCORE', X + 16, 242, 15, COLORS.dim, { align: 'left', spacing: 3 });
  drawSevenSegment(ctx, formatScore(game.board.score), X + WIDTH - 18, 262, 68, COLORS.amber);
}

function drawCounters(ctx, game) {
  const cells = [
    ['BALL', game.phase === 'attract' ? '-' : `${Math.min(game.ball, BALLS_PER_GAME)} / ${BALLS_PER_GAME}`, COLORS.ink],
    ['BONUS', `${game.bonusX}X`, game.bonusX > 1 ? COLORS.amber : COLORS.ink],
    ['EXTRA BALL', game.extraBalls > 0 ? 'LIT' : '-', game.extraBalls > 0 ? COLORS.green : COLORS.dim],
  ];
  const cellWidth = (WIDTH - 20) / 3;
  cells.forEach(([label, value, color], index) => {
    const x = X + index * (cellWidth + 10);
    roundedRect(ctx, x, 360, cellWidth, 70, 8);
    ctx.fillStyle = COLORS.glass;
    ctx.fill();
    ctx.strokeStyle = withAlpha(COLORS.brass, 0.5);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    drawLabel(ctx, label, x + cellWidth / 2, 378, 13, COLORS.dim, { spacing: 2 });
    drawLabel(ctx, value, x + cellWidth / 2, 408, 30, color);
  });
}

/** The headline of the moment; when nothing just happened, the running mission or a hint. */
function currentMessage(game) {
  if (game.board.callout) return game.board.callout;
  const mission = activeMission(game.missions);
  if (mission) return { text: mission.name, detail: mission.goal };
  if (game.multiball.active) return { text: 'MULTIBALL', detail: 'Both ramps score jackpots' };
  if (game.phase === 'attract') return { text: 'PRESS SPACE', detail: 'Three balls. Four missions. Line up the orrery.' };
  if (game.phase === 'over') return { text: 'GAME OVER', detail: 'Press SPACE to play again' };
  return { text: 'BRASS ORRERY', detail: 'Lit arrows show the shots that pay. Start a mission at the observatory.' };
}

function drawCallout(ctx, game) {
  drawGlass(ctx, 444, 150);
  const message = currentMessage(game);
  drawLabel(ctx, message.text, X + WIDTH / 2, 484, message.text.length > 16 ? 28 : 36, COLORS.amber, { spacing: 2 });
  ctx.save();
  ctx.font = `normal 20px ${FONTS.label}`;
  const lines = wrapText(ctx, message.detail, WIDTH - 36).slice(0, 2);
  ctx.restore();
  lines.forEach((line, index) => {
    drawLabel(ctx, line, X + WIDTH / 2, 530 + index * 28 - (lines.length - 1) * 4, 20, COLORS.ink, { weight: 'normal' });
  });
}

function drawComboClock(ctx, game) {
  const { combo } = game;
  const live = combo.timeLeft > 0;
  drawLabel(ctx, live ? `COMBO ${combo.chain}X` : 'COMBO', X + 4, 628, 24, live ? COLORS.amber : COLORS.dim, { align: 'left', spacing: 2 });
  const barX = X + 170;
  const barWidth = WIDTH - 170;
  roundedRect(ctx, barX, 616, barWidth, 24, 6);
  ctx.fillStyle = COLORS.glass;
  ctx.fill();
  ctx.strokeStyle = withAlpha(COLORS.brass, 0.5);
  ctx.lineWidth = 1.5;
  ctx.stroke();
  if (live) {
    roundedRect(ctx, barX + 3, 619, (barWidth - 6) * (combo.timeLeft / COMBO_WINDOW), 18, 4);
    ctx.fillStyle = COLORS.amber;
    ctx.fill();
  }
}

function drawStatusLamps(ctx, game) {
  const saving = ballSaveActive(game.ballSave) && game.phase === 'play';
  const lamps = [
    ['BALL SAVE', saving && (game.ballSave.waiting || game.ballSave.timeLeft > 3 || blink(game.time, 0.3)), COLORS.green],
    ['KICKBACK', game.table.lanes.kickbackLit, COLORS.green],
    [game.tilt.tilted ? 'TILT' : 'TILT WARN', game.tilt.tilted || game.tilt.warnings > 1, COLORS.red],
  ];
  const cellWidth = (WIDTH - 20) / 3;
  lamps.forEach(([label, lit, color], index) => {
    const x = X + index * (cellWidth + 10);
    roundedRect(ctx, x, 664, cellWidth, 40, 8);
    ctx.fillStyle = lit ? color : withAlpha(color, 0.1);
    ctx.fill();
    ctx.strokeStyle = withAlpha(COLORS.brass, 0.5);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    drawLabel(ctx, label, x + cellWidth / 2, 685, 16, lit ? '#101010' : COLORS.dim, { spacing: 1 });
  });
}

export function drawDisplayPanel(ctx, game) {
  drawScore(ctx, game);
  drawCounters(ctx, game);
  drawCallout(ctx, game);
  drawComboClock(ctx, game);
  drawStatusLamps(ctx, game);
}

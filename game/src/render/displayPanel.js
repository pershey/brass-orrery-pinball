// The left panel: the score in seven-segment digits, the ball and bonus counters, the callout that says what
// just happened, the combo clock and the status lamps. The cabinet has already painted the glass they sit on.

import { formatScore } from '../rules/score.js';
import { BALLS_PER_GAME } from '../rules/game.js';
import { COMBO_WINDOW } from '../rules/combo.js';
import { ballSaveActive } from '../rules/ballSave.js';
import { activeMission } from '../rules/missions.js';
import { PHASES_TO_FULL } from '../rules/moonPhases.js';
import { CARDS } from './view.js';
import { COLORS, FONTS } from './palette.js';
import { drawLabel, withAlpha, roundedRect, blink } from './brush.js';
import { drawSevenSegment } from './sevenSegment.js';

const X = CARDS.left.x + 22;
const WIDTH = CARDS.left.width - 44;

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
  const top = CARDS.left.score[0];
  drawLabel(ctx, 'SCORE', X, top + 24, 14, COLORS.dim, { align: 'left', spacing: 5 });
  drawSevenSegment(ctx, formatScore(game.board.score), X + WIDTH, top + 46, 64, COLORS.amber);
}

function drawCounters(ctx, game) {
  const top = CARDS.left.counters[0];
  const moonlight = game.phase === 'play' ? game.moon.moonlight : 0;
  const cells = [
    ['BALL', game.phase === 'attract' ? '-' : `${Math.min(game.ball, BALLS_PER_GAME)} / ${BALLS_PER_GAME}`, COLORS.ink],
    ['BONUS', `${game.bonusX}X`, game.bonusX > 1 ? COLORS.amber : COLORS.ink],
    moonlight > 0
      ? ['MOONLIGHT', `2X ${Math.ceil(moonlight)}`, blink(game.time, 0.4) ? '#ffffff' : COLORS.cyan]
      : ['MOON', `${game.moon.phase} / ${PHASES_TO_FULL}`, game.moon.phase > 0 ? COLORS.steel : COLORS.dim],
    ['EXTRA', game.extraBalls > 0 ? 'LIT' : '-', game.extraBalls > 0 ? COLORS.green : COLORS.dim],
  ];
  const cellWidth = WIDTH / cells.length;
  cells.forEach(([label, value, color], index) => {
    const centre = X + cellWidth * (index + 0.5);
    if (index > 0) {
      ctx.fillStyle = withAlpha(COLORS.brass, 0.3);
      ctx.fillRect(centre - cellWidth / 2, top + 14, 1.5, 48);
    }
    drawLabel(ctx, label, centre, top + 22, 12, COLORS.dim, { spacing: 2 });
    drawLabel(ctx, value, centre, top + 51, 26, color, { spacing: 1 });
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
  if (game.moon.moonlight > 0) return { text: 'MOONLIGHT', detail: `All scores doubled for ${Math.ceil(game.moon.moonlight)} more seconds` };
  return { text: 'BRASS ORRERY', detail: 'Lit arrows show the shots that pay. Start a mission at the observatory.' };
}

function drawCallout(ctx, game) {
  const top = CARDS.left.callout[0];
  const message = currentMessage(game);
  ctx.save();
  ctx.shadowColor = COLORS.amber;
  ctx.shadowBlur = 18;
  drawLabel(ctx, message.text, X + WIDTH / 2, top + 50, message.text.length > 16 ? 28 : 38, COLORS.brassLight, { spacing: 3 });
  ctx.restore();
  ctx.save();
  ctx.font = `normal 19px ${FONTS.label}`;
  const lines = wrapText(ctx, message.detail, WIDTH - 20).slice(0, 2);
  ctx.restore();
  lines.forEach((line, index) => {
    drawLabel(ctx, line, X + WIDTH / 2, top + 98 + index * 26 - (lines.length - 1) * 5, 19, COLORS.ink, { weight: 'normal', spacing: 0.5 });
  });
}

function drawComboClock(ctx, game) {
  const y = CARDS.left.status[0] + 32;
  const { combo } = game;
  const live = combo.timeLeft > 0;
  drawLabel(ctx, live ? `COMBO ${combo.chain}X` : 'COMBO', X, y, 21, live ? COLORS.amber : COLORS.dim, { align: 'left', spacing: 3 });
  const barX = X + 150;
  const barWidth = WIDTH - 150;
  roundedRect(ctx, barX, y - 8, barWidth, 16, 8);
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fill();
  ctx.strokeStyle = withAlpha(COLORS.brass, 0.5);
  ctx.lineWidth = 1.2;
  ctx.stroke();
  if (!live) return;
  ctx.save();
  ctx.shadowColor = COLORS.amber;
  ctx.shadowBlur = 12;
  roundedRect(ctx, barX + 3, y - 5, (barWidth - 6) * (combo.timeLeft / COMBO_WINDOW), 10, 5);
  ctx.fillStyle = COLORS.amber;
  ctx.fill();
  ctx.restore();
}

function drawStatusLamps(ctx, game) {
  const y = CARDS.left.status[0] + 64;
  const saving = ballSaveActive(game.ballSave) && game.phase === 'play';
  const lamps = [
    ['SAVER', saving && (game.ballSave.waiting || game.ballSave.timeLeft > 3 || blink(game.time, 0.3)), COLORS.green],
    ['KICKBACK', game.table.lanes.kickbackLit, COLORS.green],
    ['STARGATE', game.table.lanes.gateLit, COLORS.cyan],
    [game.tilt.tilted ? 'TILT' : 'DANGER', game.tilt.tilted || game.tilt.warnings > 1, COLORS.red],
  ];
  const cellWidth = (WIDTH - 30) / lamps.length;
  lamps.forEach(([label, lit, color], index) => {
    const x = X + index * (cellWidth + 10);
    ctx.save();
    if (lit) {
      ctx.shadowColor = color;
      ctx.shadowBlur = 16;
    }
    roundedRect(ctx, x, y, cellWidth, 36, 18);
    ctx.fillStyle = lit ? color : 'rgba(0,0,0,0.35)';
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = withAlpha(color, lit ? 1 : 0.4);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    drawLabel(ctx, label, x + cellWidth / 2, y + 19, 12.5, lit ? '#06140a' : withAlpha(color, 0.6), { spacing: 1 });
  });
}

export function drawDisplayPanel(ctx, game) {
  drawScore(ctx, game);
  drawCounters(ctx, game);
  drawCallout(ctx, game);
  drawComboClock(ctx, game);
  drawStatusLamps(ctx, game);
}

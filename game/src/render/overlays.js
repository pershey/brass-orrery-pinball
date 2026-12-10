// Plates laid over the table between balls: the title, the end-of-ball bonus count, game over and pause.

import { formatScore } from '../rules/score.js';
import { TABLE_X } from './view.js';
import { COLORS, FONTS } from './palette.js';
import { drawLabel, drawGlassPlate, blink } from './brush.js';

const CENTRE = TABLE_X + 302;

function drawPlate(ctx, y, height) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 40;
  drawGlassPlate(ctx, CENTRE - 250, y, 500, height, 0.84);
  ctx.restore();
}

function drawTitlePlate(ctx, game) {
  drawPlate(ctx, 520, 220);
  drawLabel(ctx, 'BRASS ORRERY', CENTRE, 572, 48, COLORS.brassLight, { font: FONTS.title, spacing: 4 });
  if (blink(game.time, 1)) drawLabel(ctx, 'PRESS SPACE TO PLAY', CENTRE, 628, 28, COLORS.amber, { spacing: 3 });
  drawLabel(ctx, 'Flippers: Z and /  or the arrow keys  or the mouse buttons', CENTRE, 676, 17, COLORS.ink, { weight: 'normal' });
  drawLabel(ctx, 'Hold SPACE to pull the plunger. Shoot what is lit.', CENTRE, 704, 17, COLORS.ink, { weight: 'normal' });
}

function drawBonusPlate(ctx, game) {
  const { bonus } = game;
  const height = 150 + bonus.lines.length * 30;
  const y = 560 - height / 2;
  drawPlate(ctx, y, height);
  drawLabel(ctx, bonus.tilted ? 'TILT · NO BONUS' : 'END OF BALL BONUS', CENTRE, y + 38, 28, bonus.tilted ? COLORS.red : COLORS.brassLight, { spacing: 3 });
  bonus.lines.forEach((line, row) => {
    const rowY = y + 80 + row * 30;
    drawLabel(ctx, `${line.count} × ${line.label}`, CENTRE - 210, rowY, 20, COLORS.ink, { align: 'left', weight: 'normal' });
    drawLabel(ctx, formatScore(line.points), CENTRE + 210, rowY, 20, COLORS.ink, { align: 'right' });
  });
  const totalY = y + height - 36;
  drawLabel(ctx, `BONUS ${bonus.multiplier}X`, CENTRE - 210, totalY, 24, COLORS.amber, { align: 'left' });
  drawLabel(ctx, `+${formatScore(bonus.total)}`, CENTRE + 210, totalY, 30, COLORS.amber, { align: 'right' });
}

function drawGameOverPlate(ctx, game) {
  drawPlate(ctx, 410, 300);
  drawLabel(ctx, 'GAME OVER', CENTRE, 462, 46, COLORS.brassLight, { font: FONTS.title, spacing: 5 });
  drawLabel(ctx, formatScore(game.board.score), CENTRE, 528, 50, COLORS.amber);
  const placed = game.place >= 0 ? `High score: place ${game.place + 1} of ${game.highScores.length}` : 'Missions and combos make the big scores';
  drawLabel(ctx, placed, CENTRE, 582, 20, game.place >= 0 ? COLORS.green : COLORS.ink, { weight: 'normal' });
  // The logbook's last line of the game.
  if (game.log.entry) drawLabel(ctx, game.log.entry.text, CENTRE, 624, 19, '#fff4d6', { font: FONTS.title, spacing: 2 });
  if (blink(game.time, 1)) drawLabel(ctx, 'PRESS SPACE TO PLAY AGAIN', CENTRE, 670, 24, COLORS.amber, { spacing: 2 });
}

export function drawOverlays(ctx, game, paused) {
  if (game.phase === 'attract') drawTitlePlate(ctx, game);
  if (game.phase === 'bonus' && game.bonus) drawBonusPlate(ctx, game);
  if (game.phase === 'over') drawGameOverPlate(ctx, game);
  if (paused) {
    drawPlate(ctx, 440, 120);
    drawLabel(ctx, 'PAUSED', CENTRE, 486, 40, COLORS.brassLight, { spacing: 6 });
    drawLabel(ctx, 'Press P to go on', CENTRE, 530, 20, COLORS.ink, { weight: 'normal' });
  }
}

// The right panel: the four missions and how far each has got, the multiball locks, the list of shots that
// are lit right now, and the high scores.

import { MISSIONS, ALIGNMENT_TIME } from '../rules/missions.js';
import { LOCKS_TO_START } from '../rules/multiball.js';
import { formatScore } from '../rules/score.js';
import { RIGHT_PANEL } from './view.js';
import { COLORS } from './palette.js';
import { drawLabel, withAlpha, drawGlow, roundedRect, blink } from './brush.js';

const X = RIGHT_PANEL.x + 40;
const WIDTH = RIGHT_PANEL.width - 80;
const MISSION_COLORS = [COLORS.amber, COLORS.cyan, COLORS.rose, COLORS.teal];

function drawLamp(ctx, x, y, radius, color, lit) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = lit ? color : withAlpha(color, 0.15);
  ctx.fill();
  ctx.strokeStyle = withAlpha(COLORS.brass, 0.8);
  ctx.lineWidth = 2;
  ctx.stroke();
  if (lit) drawGlow(ctx, x, y, radius * 2.8, color, 0.7);
}

function drawProgressBar(ctx, x, y, width, share, color) {
  roundedRect(ctx, x, y, width, 10, 4);
  ctx.fillStyle = withAlpha(color, 0.18);
  ctx.fill();
  roundedRect(ctx, x, y, Math.max(6, width * Math.min(1, share)), 10, 4);
  ctx.fillStyle = color;
  ctx.fill();
}

function drawMissions(ctx, game) {
  const { missions } = game;
  MISSIONS.forEach((mission, index) => {
    const y = 110 + index * 62;
    const color = MISSION_COLORS[index];
    const running = missions.active === index;
    const done = missions.done[index];
    const next = !done && !running && missions.ready && missions.active < 0 && missions.done.indexOf(false) === index;
    drawLamp(ctx, X + 16, y, 14, color, done || (running && blink(game.time, 0.4)));
    drawLabel(ctx, mission.name, X + 44, y - 8, 25, done || running ? COLORS.ink : COLORS.dim, { align: 'left', spacing: 1 });
    if (running) {
      drawLabel(ctx, `${missions.progress} / ${mission.need}`, X + WIDTH - 70, y - 8, 22, color, { align: 'right' });
      drawLabel(ctx, `${Math.ceil(missions.timeLeft)}s`, X + WIDTH, y - 8, 22, COLORS.ink, { align: 'right' });
      drawProgressBar(ctx, X + 44, y + 12, WIDTH - 44, missions.progress / mission.need, color);
    } else {
      const status = done ? 'COMPLETE' : next ? 'LIT AT THE OBSERVATORY' : mission.goal;
      drawLabel(ctx, status, X + 44, y + 16, 15, done ? color : next ? COLORS.cyan : COLORS.dim, { align: 'left', weight: next || done ? 'bold' : 'normal' });
      if (done) drawLabel(ctx, `+${formatScore(mission.award)}`, X + WIDTH, y - 8, 20, color, { align: 'right' });
    }
  });
  const y = 110 + MISSIONS.length * 62;
  const aligned = missions.alignment > 0;
  drawLamp(ctx, X + 16, y, 14, COLORS.brassLight, aligned && blink(game.time, 0.24));
  drawLabel(ctx, 'GRAND ALIGNMENT', X + 44, y - 8, 25, aligned ? COLORS.brassLight : COLORS.dim, { align: 'left', spacing: 1 });
  if (aligned) {
    drawProgressBar(ctx, X + 44, y + 12, WIDTH - 44, missions.alignment / ALIGNMENT_TIME, COLORS.brassLight);
  } else {
    drawLabel(ctx, `Finish all four: ${missions.done.filter(Boolean).length} of ${MISSIONS.length} done`, X + 44, y + 16, 15, COLORS.dim, { align: 'left', weight: 'normal' });
  }
}

function drawMultiball(ctx, game) {
  const { multiball } = game;
  for (let lock = 0; lock < LOCKS_TO_START; lock++) {
    const lit = multiball.active || multiball.locked > lock;
    const nextLock = multiball.lockLit && multiball.locked === lock && blink(game.time, 0.36);
    drawLamp(ctx, X + 16 + lock * 40, 468, 13, COLORS.green, lit || nextLock);
  }
  let status = 'Drop S-T-A-R to light the lock';
  let color = COLORS.dim;
  if (multiball.active) {
    status = multiball.superLit ? 'SUPER JACKPOT LIT' : `JACKPOT ${formatScore(multiball.jackpotValue)}`;
    color = COLORS.red;
  } else if (multiball.lockLit) {
    status = multiball.locked === LOCKS_TO_START - 1 ? 'SHOOT THE OBSERVATORY' : 'LOCK IS LIT';
    color = COLORS.green;
  } else if (multiball.locked > 0) {
    status = `${multiball.locked} LOCKED · drop S-T-A-R`;
    color = COLORS.ink;
  }
  drawLabel(ctx, status, X + WIDTH, 468, multiball.active || multiball.lockLit ? 22 : 17, color, { align: 'right' });
}

function drawShootNext(ctx, game, list) {
  if (list.length === 0) {
    const idle = game.phase === 'play' ? 'Launch the ball' : game.phase === 'bonus' ? 'Counting the bonus' : 'Press SPACE to start';
    drawLabel(ctx, idle, X, 576, 20, COLORS.dim, { align: 'left', weight: 'normal' });
    return;
  }
  list.slice(0, 5).forEach((entry, row) => {
    const y = 576 + row * 38;
    ctx.fillStyle = entry.color;
    ctx.beginPath();
    ctx.moveTo(X + 2, y - 11);
    ctx.lineTo(X + 22, y);
    ctx.lineTo(X + 2, y + 11);
    ctx.closePath();
    ctx.fill();
    drawGlow(ctx, X + 10, y, 22, entry.color, 0.5);
    drawLabel(ctx, entry.shot, X + 34, y, 22, COLORS.ink, { align: 'left' });
    drawLabel(ctx, entry.value ? `${entry.why} ${entry.value}` : entry.why, X + WIDTH, y, 17, entry.color, { align: 'right' });
  });
}

function drawHighScores(ctx, game) {
  game.highScores.forEach((row, index) => {
    const y = 816 + index * 30;
    const mine = game.phase === 'over' && game.place === index;
    const color = mine ? COLORS.amber : index === 0 ? COLORS.ink : COLORS.dim;
    drawLabel(ctx, `${index + 1}`, X + 4, y, 19, color, { align: 'left' });
    drawLabel(ctx, row.name, X + 34, y, 19, color, { align: 'left', spacing: 1 });
    drawLabel(ctx, formatScore(row.score), X + WIDTH, y, 19, color, { align: 'right' });
  });
}

export function drawMissionPanel(ctx, game, list) {
  drawMissions(ctx, game);
  drawMultiball(ctx, game);
  drawShootNext(ctx, game, list);
  drawHighScores(ctx, game);
}

// The right panel: the four missions, each a planet that lights when it is done, the multiball locks, the
// list of shots that are lit right now, and the high scores. The cabinet has already painted the glass.

import { MISSIONS, ALIGNMENT_TIME } from '../rules/missions.js';
import { LOCKS_TO_START } from '../rules/multiball.js';
import { formatScore } from '../rules/score.js';
import { CARDS } from './view.js';
import { COLORS, MISSION_COLORS } from './palette.js';
import { drawLabel, withAlpha, drawGlow, drawPlanet, roundedRect, blink } from './brush.js';

const X = CARDS.right.x + 22;
const WIDTH = CARDS.right.width - 44;
// A world for each mission: sun-gold, ice, ember and sea.
const WORLDS = [
  { core: '#ffe9a0', rim: '#c46a00' }, { core: '#c8f4ff', rim: '#1a5a9a' },
  { core: '#ffb09a', rim: '#8e1230' }, { core: '#a8fff0', rim: '#075a68' },
];
const STEEL = { core: '#e8eefc', rim: '#4a5a80' };

function drawWorld(ctx, x, y, world, color, lit) {
  if (lit) drawGlow(ctx, x, y, 40, color, 0.75);
  drawPlanet(ctx, x, y, 15, world, lit ? 1 : 0.25);
  ctx.strokeStyle = withAlpha(lit ? color : COLORS.brass, lit ? 0.9 : 0.4);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(x, y, 23, 7, -0.3, 0, Math.PI * 2);
  ctx.stroke();
}

function drawProgressBar(ctx, x, y, width, share, color) {
  roundedRect(ctx, x, y, width, 8, 4);
  ctx.fillStyle = withAlpha(color, 0.2);
  ctx.fill();
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
  roundedRect(ctx, x, y, Math.max(8, width * Math.min(1, share)), 8, 4);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawMissions(ctx, game) {
  const { missions } = game;
  const top = CARDS.right.missions[0] + 82;
  const textX = X + 52;
  MISSIONS.forEach((mission, index) => {
    const y = top + index * 60;
    const color = MISSION_COLORS[index];
    const running = missions.active === index;
    const done = missions.done[index];
    const next = !done && !running && missions.ready && missions.active < 0 && missions.done.indexOf(false) === index;
    drawWorld(ctx, X + 20, y, WORLDS[index], color, done || (running && blink(game.time, 0.4)));
    drawLabel(ctx, mission.name, textX, y - 9, 23, done || running ? COLORS.ink : COLORS.dim, { align: 'left', spacing: 2 });
    if (running) {
      drawLabel(ctx, `${missions.progress} / ${mission.need}`, X + WIDTH - 62, y - 9, 21, color, { align: 'right' });
      drawLabel(ctx, `${Math.ceil(missions.timeLeft)}s`, X + WIDTH, y - 9, 21, COLORS.ink, { align: 'right' });
      drawProgressBar(ctx, textX, y + 12, WIDTH - 52, missions.progress / mission.need, color);
    } else {
      const status = done ? 'COMPLETE' : next ? 'LIT AT THE OBSERVATORY' : mission.goal;
      drawLabel(ctx, status, textX, y + 15, 14, done ? color : next ? COLORS.cyan : COLORS.dim, { align: 'left', weight: next || done ? 'bold' : 'normal', spacing: done || next ? 2 : 0.5 });
      if (done) drawLabel(ctx, `+${formatScore(mission.award)}`, X + WIDTH, y - 9, 19, color, { align: 'right' });
    }
  });
  const y = top + MISSIONS.length * 60;
  const aligned = missions.alignment > 0;
  drawWorld(ctx, X + 20, y, { core: '#fff6cf', rim: '#9a6a1c' }, COLORS.brassLight, aligned && blink(game.time, 0.24));
  drawLabel(ctx, 'GRAND ALIGNMENT', textX, y - 9, 23, aligned ? COLORS.brassLight : COLORS.dim, { align: 'left', spacing: 2 });
  if (aligned) {
    drawProgressBar(ctx, textX, y + 12, WIDTH - 52, missions.alignment / ALIGNMENT_TIME, COLORS.brassLight);
  } else {
    drawLabel(ctx, `Finish all four: ${missions.done.filter(Boolean).length} of ${MISSIONS.length} done`, textX, y + 15, 14, COLORS.dim, { align: 'left', weight: 'normal', spacing: 0.5 });
  }
}

function drawMultiball(ctx, game) {
  const { multiball } = game;
  const y = CARDS.right.multiball[0] + 68;
  for (let lock = 0; lock < LOCKS_TO_START; lock++) {
    const lit = multiball.active || multiball.locked > lock;
    const nextLock = multiball.lockLit && multiball.locked === lock && blink(game.time, 0.36);
    const x = X + 16 + lock * 38;
    if (lit || nextLock) drawGlow(ctx, x, y, 30, COLORS.green, 0.7);
    drawPlanet(ctx, x, y, 12, STEEL, lit || nextLock ? 1 : 0.2);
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
  const loud = multiball.active || multiball.lockLit;
  drawLabel(ctx, status, X + WIDTH, y + 1, loud ? 21 : 16, color, { align: 'right', spacing: loud ? 1.5 : 0.5, weight: loud ? 'bold' : 'normal' });
}

function drawShootNext(ctx, game, list) {
  const top = CARDS.right.shots[0] + 72;
  if (list.length === 0) {
    const idle = game.phase === 'play' ? 'Launch the ball' : game.phase === 'bonus' ? 'Counting the bonus' : 'Press SPACE to start';
    drawLabel(ctx, idle, X, top, 19, COLORS.dim, { align: 'left', weight: 'normal' });
    return;
  }
  list.slice(0, 5).forEach((entry, row) => {
    const y = top + row * 35;
    // Each lit shot is a bar of its lamp's light with the arrow at its head.
    const bar = ctx.createLinearGradient(X, 0, X + WIDTH, 0);
    bar.addColorStop(0, withAlpha(entry.color, 0.3));
    bar.addColorStop(0.6, withAlpha(entry.color, 0.04));
    bar.addColorStop(1, withAlpha(entry.color, 0.14));
    roundedRect(ctx, X - 8, y - 15, WIDTH + 16, 30, 6);
    ctx.fillStyle = bar;
    ctx.fill();
    ctx.fillStyle = entry.color;
    ctx.beginPath();
    ctx.moveTo(X, y - 9);
    ctx.lineTo(X + 17, y);
    ctx.lineTo(X, y + 9);
    ctx.closePath();
    ctx.fill();
    drawGlow(ctx, X + 8, y, 20, entry.color, 0.5);
    drawLabel(ctx, entry.shot, X + 30, y + 1, 20, COLORS.ink, { align: 'left', spacing: 1.5 });
    drawLabel(ctx, entry.value ? `${entry.why} ${entry.value}` : entry.why, X + WIDTH, y + 1, 15, entry.color, { align: 'right', spacing: 0.5 });
  });
}

function drawHighScores(ctx, game) {
  const top = CARDS.right.scores[0] + 68;
  game.highScores.forEach((row, index) => {
    const y = top + index * 27;
    const mine = game.phase === 'over' && game.place === index;
    const color = mine ? COLORS.amber : index === 0 ? COLORS.brassLight : COLORS.dim;
    drawLabel(ctx, `${index + 1}`, X + 4, y, 18, color, { align: 'left' });
    drawLabel(ctx, row.name, X + 34, y, 18, color, { align: 'left', spacing: 2.5 });
    drawLabel(ctx, formatScore(row.score), X + WIDTH, y, 18, color, { align: 'right', spacing: 1 });
  });
}

export function drawMissionPanel(ctx, game, list) {
  drawMissions(ctx, game);
  drawMultiball(ctx, game);
  drawShootNext(ctx, game, list);
  drawHighScores(ctx, game);
}

// The game itself: three balls, from the first plunge to the high score table. It owns the table, feeds the
// player's buttons to it, steps the physics, hands every switch to the rules and decides what a drain costs.

import { createRng } from '../core/rng.js';
import { createTable } from '../table/createTable.js';
import { stepWorld, TICK } from '../physics/world.js';
import { serveBall, updatePlunger, ballOnPlunger } from '../table/plunger.js';
import { rotateTopLanes } from '../table/lanes.js';
import { raiseDropTargets } from '../table/dropTargets.js';
import { createScoreboard, announce, tickScoreboard, formatScore } from './score.js';
import { createCombo, tickCombo, resetCombo } from './combo.js';
import { createMissions, tickMissions } from './missions.js';
import { createMultiball, endMultiball } from './multiball.js';
import { createBallSave, readyBallSave, ballSaveActive, useBallSave, cancelBallSave, tickBallSave } from './ballSave.js';
import { createBallCounts, countBonus } from './bonus.js';
import { createTilt, nudgeTable, tickTilt, clearTilt } from './tilt.js';
import { createMoonPhases, tickMoonPhases } from './moonPhases.js';
import { loadHighScores, recordHighScore } from './highScores.js';
import { createLogbook, writeLog, tickLogbook } from './logbook.js';
import { handleTableEvent } from './switches.js';

export const BALLS_PER_GAME = 3;
const BONUS_SHOW_TIME = 3;

export function createGame(options = {}) {
  const rng = createRng(options.seed ?? 20261210);
  return {
    rng,
    table: createTable(rng),
    phase: 'attract',          // attract | play | bonus | over
    time: 0,
    board: createScoreboard(),
    combo: createCombo(),
    missions: createMissions(),
    multiball: createMultiball(),
    ballSave: createBallSave(),
    tilt: createTilt(),
    ball: 0,
    extraBalls: 0,
    bonusX: 1,
    counts: createBallCounts(),
    bonus: null,
    bonusTimer: 0,
    skillShot: { live: false, lane: 1 },
    crossRamp: { left: 0, right: 0 },
    spinnerLit: 0,
    moon: createMoonPhases(),
    log: createLogbook(),
    supernova: 0,            // seconds of 3,000-point bumpers left
    warps: 0,                 // where the wormhole's wheel of awards stands
    highScores: loadHighScores(),
    keepScores: options.keepScores ?? true,   // false for games the robot plays
    place: -1,
    sounds: [],               // names of sounds to play this tick; the audio drains it
    stats: {},                // how often each switch fired, for the soak test
    held: { left: false, right: false, nudge: false, start: false },
  };
}

function serveNewBall(game) {
  const { table } = game;
  game.counts = createBallCounts();
  game.bonusX = 1;
  game.crossRamp.left = 0;
  game.crossRamp.right = 0;
  game.spinnerLit = 0;
  game.supernova = 0;
  resetCombo(game.combo);
  clearTilt(game.tilt);
  table.lanes.topLit.fill(false);
  readyBallSave(game.ballSave);
  game.skillShot.live = true;
  game.skillShot.lane = Math.floor(game.rng.range(0, 3));
  serveBall(table);
  game.phase = 'play';
  announce(game.board, `BALL ${game.ball}`, 'Hold SPACE to pull the plunger, release to launch');
}

export function startGame(game) {
  const { table } = game;
  table.balls.length = 0;
  table.events.length = 0;
  table.plunger.queued = 0;
  table.saucer.ball = null;
  table.wormhole.ball = null;
  table.lanes.kickbackLit = true;
  table.lanes.gateLit = true;
  raiseDropTargets(table.drops);
  game.board = createScoreboard();
  game.combo = createCombo();
  game.missions = createMissions();
  game.multiball = createMultiball();
  game.moon = createMoonPhases();
  game.log = createLogbook();
  game.warps = 0;
  game.ball = 1;
  game.extraBalls = 0;
  game.bonus = null;
  game.place = -1;
  serveNewBall(game);
  game.sounds.push('start');
}

function endBall(game) {
  game.bonus = countBonus(game.counts, game.bonusX, game.tilt.tilted);
  game.bonusTimer = BONUS_SHOW_TIME;
  game.phase = 'bonus';
  cancelBallSave(game.ballSave);
  if (game.missions.active >= 0) game.missions.active = -1;
  game.sounds.push('drain');
}

function afterBonus(game) {
  game.board.score += game.bonus.total;
  game.bonus = null;
  if (game.extraBalls > 0) {
    game.extraBalls--;
    serveNewBall(game);
    announce(game.board, 'SHOOT AGAIN', 'Extra ball');
    return;
  }
  if (game.ball < BALLS_PER_GAME) {
    game.ball++;
    serveNewBall(game);
    return;
  }
  game.phase = 'over';
  game.place = recordHighScore(game.highScores, game.board.score, game.keepScores);
  writeLog(game.log, game.place >= 0 ? 'highScore' : 'gameOver');
  game.sounds.push('over');
}

/** A ball left the table. With others still in play it is just gone; the last one ends the ball unless saved. */
function handleDrain(game, escaped) {
  const { table, multiball, ballSave } = game;
  const remaining = table.balls.length + table.plunger.queued;
  if (multiball.active && ballSaveActive(ballSave) && !game.tilt.tilted) {
    serveBall(table, true);
    return;
  }
  if (multiball.active && remaining <= 1) {
    endMultiball(multiball);
    announce(game.board, 'MULTIBALL OVER', `${multiball.jackpots} jackpots`);
  }
  if (remaining > 0) return;
  if (escaped || (ballSaveActive(ballSave) && !game.tilt.tilted)) {
    useBallSave(ballSave);
    serveBall(table, true);
    announce(game.board, 'BALL SAVED', 'Launching again');
    game.sounds.push('saved');
    return;
  }
  endBall(game);
}

function readButtons(game, input) {
  const { table, tilt, held } = game;
  const live = !tilt.tilted;
  const [left, right] = table.flippers;
  if (input.left && !held.left && live) {
    rotateTopLanes(table.lanes, -1);
    game.sounds.push('flip');
  }
  if (input.right && !held.right && live) {
    rotateTopLanes(table.lanes, 1);
    game.sounds.push('flip');
  }
  left.pressed = live && input.left;
  right.pressed = live && input.right;
  if (input.nudge && !held.nudge) {
    const result = nudgeTable(tilt, table, game.rng.chance(0.5) ? 1 : -1);
    if (result === 'tilt') {
      announce(game.board, 'TILT', 'Flippers are dead and the bonus is lost');
      cancelBallSave(game.ballSave);
      game.sounds.push('tilt');
    } else if (result === 'warning') {
      announce(game.board, 'DANGER', 'One more nudge tilts the table');
    }
    game.sounds.push('nudge');
  }
}

/** Advances the game by one fixed tick. `input` is { left, right, plunge, nudge, start }, all booleans. */
export function updateGame(game, input, dt = TICK) {
  const { table, held } = game;
  game.time += dt;
  tickScoreboard(game.board, dt);
  if (game.phase !== 'over') tickLogbook(game.log, game.board.score, dt);

  if (game.phase === 'attract' || game.phase === 'over') {
    table.flippers[0].pressed = input.left;
    table.flippers[1].pressed = input.right;
    stepWorld(table, dt);
    table.events.length = 0;
    if ((input.start || input.plunge) && !held.start) startGame(game);
  } else if (game.phase === 'bonus') {
    table.flippers[0].pressed = false;
    table.flippers[1].pressed = false;
    stepWorld(table, dt);
    table.events.length = 0;
    game.bonusTimer -= dt;
    if (game.bonusTimer <= 0) afterBonus(game);
  } else {
    readButtons(game, input);
    updatePlunger(table, input.plunge, dt);
    stepWorld(table, dt);
    for (const event of table.events) {
      if (event.type === 'drain' || event.type === 'escaped') handleDrain(game, event.type === 'escaped');
      handleTableEvent(game, event);
    }
    table.events.length = 0;
    tickCombo(game.combo, dt);
    tickBallSave(game.ballSave, dt);
    tickTilt(game.tilt, dt);
    game.crossRamp.left = Math.max(0, game.crossRamp.left - dt);
    game.crossRamp.right = Math.max(0, game.crossRamp.right - dt);
    game.spinnerLit = Math.max(0, game.spinnerLit - dt);
    game.supernova = Math.max(0, game.supernova - dt);
    game.board.multiplier = tickMoonPhases(game.moon, dt);
    const missionNews = tickMissions(game.missions, dt);
    if (missionNews === 'expired') announce(game.board, 'MISSION OVER', 'Two ramps relight the observatory');
    if (missionNews === 'alignmentOver') {
      announce(game.board, 'ALIGNMENT OVER', 'The missions begin again');
      writeLog(game.log, 'alignmentOver');
    }
  }

  held.left = input.left;
  held.right = input.right;
  held.nudge = input.nudge;
  held.start = input.start || input.plunge;
}

/** True while a ball sits on the plunger waiting for the player. */
export function waitingToLaunch(game) {
  return game.phase === 'play' && ballOnPlunger(game.table) !== null && game.table.plunger.autoIn <= 0;
}

export { formatScore };

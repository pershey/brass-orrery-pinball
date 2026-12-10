// What every switch on the table does to the score and the rules: one case for each kind of event the
// mechanisms report. This is the rule sheet of the table in code.

import { POINTS, awardPoints, announce, formatScore } from './score.js';
import { registerComboShot } from './combo.js';
import { MISSIONS, activeMission, startNextMission, missionWants, advanceMission, countTowardRelight } from './missions.js';
import { lightLock, lockBall, collectJackpot, collectSuperJackpot, LOCKS_TO_START } from './multiball.js';
import { startBallSaveClock } from './ballSave.js';
import { BONUS_MAX_MULTIPLIER } from './bonus.js';
import { waxMoon, PHASES_TO_FULL, MOONLIGHT_TIME } from './moonPhases.js';
import { takeWarpAward } from './warpAwards.js';
import { writeLog } from './logbook.js';
import { serveBall } from '../table/plunger.js';

const SCORING_SWITCHES = new Set(['bumper', 'sling', 'dropTarget', 'spin', 'topLane', 'inlane', 'outlane', 'ramp', 'orbit', 'saucer', 'moon', 'wormhole']);
const CROSS_RAMP_TIME = 6;
const SPINNER_LIT_TIME = 10;
const EXTRA_BALL_AT_MISSIONS = 3;
const SUPERNOVA_EVERY = 30;       // bumper hits in one ball
const SUPERNOVA_TIME = 15;

/** Counts a step of the running mission and pays for it; pays the award when that completes the mission. */
function stepMission(game, event) {
  const mission = activeMission(game.missions);
  awardPoints(game.board, mission.step, event);
  const result = advanceMission(game.missions);
  if (!result) return;
  game.counts.missions++;
  const paid = awardPoints(game.board, mission.award, event ?? { x: 302, y: 600 }, mission.name);
  game.sounds.push('missionDone');
  if (result === 'all') {
    announce(game.board, 'GRAND ALIGNMENT', 'Every ramp and orbit scores 75,000');
    writeLog(game.log, 'alignment');
  } else {
    announce(game.board, `${mission.name} COMPLETE`, `+${formatScore(paid)}`);
    writeLog(game.log, 'mission', game.missions.done.filter(Boolean).length - 1);
  }
  if (game.missions.completed === EXTRA_BALL_AT_MISSIONS) {
    game.extraBalls++;
    announce(game.board, 'EXTRA BALL', `${mission.name} complete`);
    game.sounds.push('extraBall');
  }
}

/** A ramp or an orbit: the four big shots share combos, Comet Chase and Grand Alignment. */
function scoreBigShot(game, event, shotId, base) {
  const chain = registerComboShot(game.combo, shotId);
  const isRamp = event.type === 'ramp';
  let points = base * chain;
  let label = null;
  if (isRamp && game.crossRamp[event.side] > 0) {
    points *= 2;
    game.crossRamp[event.side] = 0;
    label = '2X RAMP';
  } else if (chain > 1) {
    label = `${chain}X COMBO`;
  }
  awardPoints(game.board, points, event, label);
  if (chain > 1) {
    announce(game.board, `${chain}X COMBO`, 'Keep the chain: shoot a different ramp or orbit');
    game.sounds.push('combo');
  }
  if (game.missions.alignment > 0) awardPoints(game.board, POINTS.alignmentShot, { x: event.x, y: event.y + 26 }, 'ALIGNMENT');
  if (missionWants(game.missions, 'comet', shotId)) stepMission(game, event);
  if (isRamp) {
    game.counts.ramps++;
    if (game.multiball.active) {
      const paid = awardPoints(game.board, collectJackpot(game.multiball), { x: event.x, y: event.y - 26 }, 'JACKPOT');
      announce(game.board, 'JACKPOT', game.multiball.superLit ? 'Super jackpot is lit at the observatory' : `+${formatScore(paid)}`);
      game.sounds.push('jackpot');
    }
    if (countTowardRelight(game.missions)) announce(game.board, 'MISSION LIT', 'Shoot the observatory');
  } else {
    game.counts.orbits++;
    game.spinnerLit = SPINNER_LIT_TIME;
  }
  game.sounds.push(isRamp ? 'ramp' : 'orbit');
}

function scoreSaucer(game, event) {
  const { board, multiball, missions, table } = game;
  if (multiball.active && multiball.superLit) {
    const paid = awardPoints(board, collectSuperJackpot(multiball), event, 'SUPER JACKPOT');
    announce(board, 'SUPER JACKPOT', `+${formatScore(paid)}`);
    writeLog(game.log, 'superJackpot');
    game.sounds.push('superJackpot');
  } else if (multiball.lockLit) {
    awardPoints(board, POINTS.lock, event);
    if (lockBall(multiball)) {
      announce(board, 'MULTIBALL', 'Both ramps score jackpots');
      writeLog(game.log, 'multiball');
      serveBall(table, true);
      serveBall(table, true);
      startBallSaveClock(game.ballSave);
      game.sounds.push('multiball');
    } else {
      announce(board, `BALL ${multiball.locked} LOCKED`, multiball.locked === LOCKS_TO_START - 1 ? 'Shoot the observatory again for multiball' : 'Drop the STAR targets to light the next lock');
      game.sounds.push('lock');
    }
  } else if (missions.ready && missions.active < 0 && missions.alignment <= 0) {
    const mission = startNextMission(missions);
    awardPoints(board, POINTS.saucer, event);
    announce(board, mission.name, mission.goal);
    game.sounds.push('mission');
  } else {
    awardPoints(board, POINTS.saucer, event);
    game.sounds.push('saucer');
  }
  table.saucer.holdFor = 1.4;
}

function scoreTopLane(game, event) {
  const { board, table } = game;
  awardPoints(board, POINTS.topLane, event);
  if (game.skillShot.live && event.index === game.skillShot.lane) {
    const paid = awardPoints(board, POINTS.skillShot, { x: event.x, y: event.y + 30 }, 'SKILL SHOT');
    announce(board, 'SKILL SHOT', `+${formatScore(paid)}`);
    game.sounds.push('skill');
  }
  table.lanes.topLit[event.index] = true;
  if (table.lanes.topLit.every(Boolean)) {
    table.lanes.topLit.fill(false);
    game.bonusX = Math.min(BONUS_MAX_MULTIPLIER, game.bonusX + 1);
    table.lanes.gateLit = true;
    awardPoints(board, POINTS.topLanesComplete, { x: 320, y: 170 });
    announce(board, `BONUS ${game.bonusX}X`, 'Top lanes complete: the stargate is lit');
    game.sounds.push('bonusX');
  }
  game.sounds.push('lane');
}

/** Waxes the moon and, at the full moon, pays out and starts Moonlight. */
function waxMoonBy(game, phases, at) {
  if (!waxMoon(game.moon, phases)) return false;
  awardPoints(game.board, POINTS.fullMoon, { x: at.x, y: at.y - 28 }, 'FULL MOON');
  game.board.multiplier = 2;
  announce(game.board, 'MOONLIGHT', `All scores doubled for ${MOONLIGHT_TIME} seconds`);
  writeLog(game.log, 'fullMoon');
  game.sounds.push('fullMoon');
  return true;
}

function scoreMoon(game, event) {
  awardPoints(game.board, POINTS.moon, event);
  game.counts.moons++;
  if (!waxMoonBy(game, 1, event)) {
    const left = PHASES_TO_FULL - game.moon.phase;
    if (game.moon.moonlight <= 0) announce(game.board, 'MOON HIT', `${left} more for the full moon`);
    game.sounds.push('moon');
  }
}

/** A trip through the wormhole pays and brings back the next warp award. */
function scoreWormhole(game, event) {
  const { board, table } = game;
  awardPoints(board, POINTS.wormhole, event);
  game.counts.warps++;
  const award = takeWarpAward(game);
  let detail = award.detail;
  if (award.id === 'stardust') detail = `+${formatScore(awardPoints(board, POINTS.stardust, { x: event.x, y: event.y - 28 }, 'STARDUST'))}`;
  if (award.id === 'stargate') table.lanes.gateLit = true;
  if (award.id === 'kickback') table.lanes.kickbackLit = true;
  if (award.id === 'spinner') game.spinnerLit = SPINNER_LIT_TIME;
  if (award.id === 'bonusX') game.bonusX++;
  announce(board, `WARP: ${award.name}`, detail);
  if (award.id === 'moon') waxMoonBy(game, 2, event);
  game.sounds.push('wormhole');
}

function scoreBumper(game, event) {
  const value = game.supernova > 0 ? POINTS.supernovaBumper : POINTS.bumper + 100 * Math.floor(game.counts.bumpers / 25);
  awardPoints(game.board, value, event);
  game.counts.bumpers++;
  if (missionWants(game.missions, 'planetfall')) stepMission(game, event);
  if (game.counts.bumpers % SUPERNOVA_EVERY === 0) {
    game.supernova = SUPERNOVA_TIME;
    announce(game.board, 'SUPERNOVA', `Planets score ${formatScore(POINTS.supernovaBumper)} a hit`);
    writeLog(game.log, 'supernova');
    game.sounds.push('supernova');
  }
  game.sounds.push('bumper');
}

export function handleTableEvent(game, event) {
  const { board, table, missions } = game;
  game.stats[event.type] = (game.stats[event.type] ?? 0) + 1;
  if (SCORING_SWITCHES.has(event.type) && game.ballSave.waiting) startBallSaveClock(game.ballSave);

  switch (event.type) {
    case 'bumper':
      scoreBumper(game, event);
      break;
    case 'sling':
      awardPoints(board, POINTS.sling);
      game.sounds.push('sling');
      break;
    case 'dropTarget':
      awardPoints(board, POINTS.dropTarget, event);
      game.counts.targets++;
      if (missionWants(missions, 'eclipse')) stepMission(game, event);
      game.sounds.push('target');
      break;
    case 'dropBank':
      awardPoints(board, POINTS.dropBank, { x: event.x, y: event.y - 28 }, 'STAR');
      table.lanes.kickbackLit = true;
      if (lightLock(game.multiball)) announce(board, 'LOCK IS LIT', 'Shoot the observatory');
      game.sounds.push('bank');
      break;
    case 'spin': {
      const inMission = missionWants(missions, 'gravity');
      awardPoints(board, game.spinnerLit > 0 ? POINTS.spinLit : POINTS.spin);
      if (inMission) stepMission(game, null);
      game.sounds.push('spin');
      break;
    }
    case 'topLane':
      scoreTopLane(game, event);
      break;
    case 'inlane':
      awardPoints(board, POINTS.inlane, event);
      // A ball in an inlane is about to reach that side's flipper: the ramp it aims at pays double.
      game.crossRamp[event.side === 'left' ? 'right' : 'left'] = CROSS_RAMP_TIME;
      game.sounds.push('lane');
      break;
    case 'outlane':
      awardPoints(board, POINTS.outlane, event);
      game.sounds.push('outlane');
      break;
    case 'kickback':
      awardPoints(board, POINTS.kickback, event, 'KICKBACK');
      announce(board, 'KICKBACK', 'Drop the STAR targets to relight it');
      game.sounds.push('kickback');
      break;
    case 'stargate':
      awardPoints(board, POINTS.stargate, event, 'STARGATE');
      announce(board, 'STARGATE', 'Complete the top lanes to relight it');
      game.sounds.push('stargate');
      break;
    case 'ramp':
      scoreBigShot(game, event, `${event.side}Ramp`, POINTS.ramp);
      break;
    case 'orbit':
      scoreBigShot(game, event, `${event.side}Orbit`, POINTS.orbit);
      break;
    case 'saucer':
      scoreSaucer(game, event);
      break;
    case 'moon':
      scoreMoon(game, event);
      break;
    case 'wormhole':
      scoreWormhole(game, event);
      break;
    case 'warpOut':
      game.sounds.push('warpOut');
      break;
    case 'saucerEject':
      game.sounds.push('eject');
      break;
    case 'launch':
      game.sounds.push('launch');
      break;
    default:
      break;
  }
  if (SCORING_SWITCHES.has(event.type)) game.skillShot.live = false;
}

export { MISSIONS };

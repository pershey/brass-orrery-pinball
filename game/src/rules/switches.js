// What every switch on the table does to the score and the rules: one case for each kind of event the
// mechanisms report. This is the rule sheet of the table in code.

import { POINTS, awardPoints, announce, formatScore } from './score.js';
import { registerComboShot } from './combo.js';
import { MISSIONS, activeMission, startNextMission, missionWants, advanceMission, countTowardRelight } from './missions.js';
import { lightLock, lockBall, collectJackpot, collectSuperJackpot, LOCKS_TO_START } from './multiball.js';
import { startBallSaveClock } from './ballSave.js';
import { BONUS_MAX_MULTIPLIER } from './bonus.js';
import { serveBall } from '../table/plunger.js';

const SCORING_SWITCHES = new Set(['bumper', 'sling', 'dropTarget', 'spin', 'topLane', 'inlane', 'outlane', 'ramp', 'orbit', 'saucer']);
const CROSS_RAMP_TIME = 6;
const SPINNER_LIT_TIME = 10;
const EXTRA_BALL_AT_MISSIONS = 3;

/** Counts a step of the running mission and pays for it; pays the award when that completes the mission. */
function stepMission(game, event) {
  const mission = activeMission(game.missions);
  awardPoints(game.board, mission.step, event);
  const result = advanceMission(game.missions);
  if (!result) return;
  game.counts.missions++;
  awardPoints(game.board, mission.award, event ?? { x: 302, y: 600 }, `${mission.name} +${formatScore(mission.award)}`);
  game.sounds.push('mission');
  if (result === 'all') {
    announce(game.board, 'GRAND ALIGNMENT', 'Every ramp and orbit scores 75,000');
  } else {
    announce(game.board, `${mission.name} COMPLETE`, `+${formatScore(mission.award)}`);
  }
  if (game.missions.completed === EXTRA_BALL_AT_MISSIONS) {
    game.extraBalls++;
    announce(game.board, 'EXTRA BALL', `${mission.name} complete`);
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
    label = `2X RAMP +${formatScore(points)}`;
  } else if (chain > 1) {
    label = `${chain}X COMBO +${formatScore(points)}`;
  }
  awardPoints(game.board, points, event, label);
  if (chain > 1) announce(game.board, `${chain}X COMBO`, 'Keep the chain: shoot a different ramp or orbit');
  if (game.missions.alignment > 0) awardPoints(game.board, POINTS.alignmentShot, { x: event.x, y: event.y + 26 }, 'ALIGNMENT +75,000');
  if (missionWants(game.missions, 'comet', shotId)) stepMission(game, event);
  if (isRamp) {
    game.counts.ramps++;
    if (game.multiball.active) {
      const jackpot = collectJackpot(game.multiball);
      awardPoints(game.board, jackpot, { x: event.x, y: event.y - 26 }, `JACKPOT +${formatScore(jackpot)}`);
      announce(game.board, 'JACKPOT', game.multiball.superLit ? 'Super jackpot is lit at the observatory' : `+${formatScore(jackpot)}`);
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
    const value = collectSuperJackpot(multiball);
    awardPoints(board, value, event, `SUPER JACKPOT +${formatScore(value)}`);
    announce(board, 'SUPER JACKPOT', `+${formatScore(value)}`);
    game.sounds.push('jackpot');
  } else if (multiball.lockLit) {
    awardPoints(board, POINTS.lock, event);
    if (lockBall(multiball)) {
      announce(board, 'MULTIBALL', 'Both ramps score jackpots');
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
    awardPoints(board, POINTS.skillShot, { x: event.x, y: event.y + 30 }, 'SKILL SHOT +25,000');
    announce(board, 'SKILL SHOT', '+25,000');
    game.sounds.push('mission');
  }
  table.lanes.topLit[event.index] = true;
  if (table.lanes.topLit.every(Boolean)) {
    table.lanes.topLit.fill(false);
    game.bonusX = Math.min(BONUS_MAX_MULTIPLIER, game.bonusX + 1);
    awardPoints(board, POINTS.topLanesComplete, { x: 320, y: 170 });
    announce(board, `BONUS ${game.bonusX}X`, 'Top lanes complete');
  }
  game.sounds.push('lane');
}

export function handleTableEvent(game, event) {
  const { board, table, missions } = game;
  game.stats[event.type] = (game.stats[event.type] ?? 0) + 1;
  if (SCORING_SWITCHES.has(event.type) && game.ballSave.waiting) startBallSaveClock(game.ballSave);

  switch (event.type) {
    case 'bumper': {
      const inMission = missionWants(missions, 'planetfall');
      awardPoints(board, POINTS.bumper + 100 * Math.floor(game.counts.bumpers / 25), event);
      game.counts.bumpers++;
      if (inMission) stepMission(game, event);
      game.sounds.push('bumper');
      break;
    }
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
      awardPoints(board, POINTS.dropBank, { x: event.x, y: event.y - 28 }, 'STAR +25,000');
      table.lanes.kickbackLit = true;
      if (lightLock(game.multiball)) announce(board, 'LOCK IS LIT', 'Shoot the observatory');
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
      break;
    case 'kickback':
      awardPoints(board, POINTS.kickback, event, 'KICKBACK');
      announce(board, 'KICKBACK', 'Drop the STAR targets to relight it');
      game.sounds.push('kickback');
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
    case 'saucerEject':
      game.sounds.push('eject');
      break;
    case 'launch':
      game.sounds.push('launch');
      break;
    default:
      break;
  }
  if (SCORING_SWITCHES.has(event.type) && event.type !== 'topLane') game.skillShot.live = false;
  if (event.type === 'topLane') game.skillShot.live = false;
}

export { MISSIONS };

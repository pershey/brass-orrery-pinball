// Which shots are lit right now, and why. The playfield inserts and the "shoot next" list on the display are
// both drawn from this, so the lights on the table always say what the rules will pay for.

import { POINTS, formatScore } from './score.js';
import { COMBO_MAX } from './combo.js';
import { activeMission, nextMission, COMET_ROUTE } from './missions.js';
import { LOCKS_TO_START } from './multiball.js';
import { PHASES_TO_FULL } from './moonPhases.js';
import { nextWarpAward } from './warpAwards.js';

export const SHOT_NAMES = {
  leftOrbit: 'LEFT ORBIT',
  leftRamp: 'LEFT RAMP',
  rightRamp: 'RIGHT RAMP',
  rightOrbit: 'RIGHT ORBIT',
  saucer: 'OBSERVATORY',
  dropTargets: 'STAR TARGETS',
  bumpers: 'PLANETS',
  spinner: 'SPINNER',
  topLanes: 'TOP LANES',
  moon: 'MOON',
  wormhole: 'WORMHOLE',
};

export const LAMP_COLORS = {
  jackpot: '#ff5548',
  mission: '#4fd6ff',
  alignment: '#fff3b0',
  lock: '#6dff8f',
  combo: '#ffd23f',
  double: '#ff9a2e',
  skill: '#ff7bd5',
  warp: '#b48cff',
  moon: '#dfe6f5',
};

const BIG_SHOTS = ['leftOrbit', 'leftRamp', 'rightRamp', 'rightOrbit'];

/** Returns { lamps: { shotId: { color, why } }, list: [{ shot, why, value }] }, the most valuable reason first. */
export function describeLitShots(game) {
  const { missions, multiball, combo } = game;
  const lamps = {};
  const list = [];
  const light = (shotId, kind, why, value = '') => {
    if (lamps[shotId]) return;
    lamps[shotId] = { color: LAMP_COLORS[kind], why };
    list.push({ shot: SHOT_NAMES[shotId], why, value, color: LAMP_COLORS[kind] });
  };

  if (game.phase !== 'play') return { lamps, list };

  if (multiball.active) {
    if (multiball.superLit) light('saucer', 'jackpot', 'SUPER JACKPOT', formatScore(POINTS.superJackpot));
    light('leftRamp', 'jackpot', 'JACKPOT', formatScore(multiball.jackpotValue));
    light('rightRamp', 'jackpot', 'JACKPOT', formatScore(multiball.jackpotValue));
  }
  if (missions.alignment > 0) {
    for (const shotId of BIG_SHOTS) light(shotId, 'alignment', 'ALIGNMENT', formatScore(POINTS.alignmentShot));
  }
  const mission = activeMission(missions);
  if (mission) {
    const left = mission.need - missions.progress;
    if (mission.id === 'eclipse') light('dropTargets', 'mission', 'ECLIPSE', `${left} to go`);
    if (mission.id === 'comet') light(COMET_ROUTE[missions.progress], 'mission', 'COMET CHASE', formatScore(mission.step));
    if (mission.id === 'planetfall') light('bumpers', 'mission', 'PLANETFALL', `${left} to go`);
    if (mission.id === 'gravity') light('spinner', 'mission', 'GRAVITY WELL', `${left} to go`);
  }
  if (multiball.lockLit) {
    const starts = multiball.locked === LOCKS_TO_START - 1;
    light('saucer', 'lock', starts ? 'START MULTIBALL' : `LOCK BALL ${multiball.locked + 1}`);
  }
  if (missions.ready && !mission && missions.alignment <= 0) {
    light('saucer', 'mission', `START ${nextMission(missions).name}`);
  }
  for (const side of ['left', 'right']) {
    if (game.crossRamp[side] > 0) light(`${side}Ramp`, 'double', '2X RAMP', formatScore(POINTS.ramp * 2));
  }
  if (combo.timeLeft > 0) {
    const next = Math.min(COMBO_MAX, combo.chain + 1);
    for (const shotId of BIG_SHOTS) if (shotId !== combo.lastShot) light(shotId, 'combo', `${next}X COMBO`);
  }
  if (game.spinnerLit > 0) light('spinner', 'double', 'LIT', `${formatScore(POINTS.spinLit)} a turn`);
  if (game.skillShot.live) light('topLanes', 'skill', 'SKILL SHOT', formatScore(POINTS.skillShot));
  if (game.supernova > 0) light('bumpers', 'jackpot', 'SUPERNOVA', `${formatScore(POINTS.supernovaBumper)} a hit`);
  if (!multiball.active && !multiball.lockLit) light('dropTargets', 'lock', 'LIGHT LOCK');
  light('wormhole', 'warp', nextWarpAward(game).name);
  light('moon', 'moon', game.moon.moonlight > 0 ? 'MOONLIGHT 2X' : 'FULL MOON', `${PHASES_TO_FULL - game.moon.phase} to go`);
  return { lamps, list };
}

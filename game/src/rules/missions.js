// Missions: four timed goals started at the observatory saucer, one for each part of the table.
// Finishing all four lines the orrery up and starts Grand Alignment, where every ramp and orbit pays big.

export const MISSIONS = [
  { id: 'eclipse', name: 'ECLIPSE', goal: 'Drop all four STAR targets', need: 4, time: 45, award: 150000, step: 10000 },
  { id: 'comet', name: 'COMET CHASE', goal: 'Hit the lit ramp or orbit, four in a row', need: 4, time: 45, award: 200000, step: 40000 },
  { id: 'planetfall', name: 'PLANETFALL', goal: 'Twenty hits on the planet bumpers', need: 20, time: 35, award: 120000, step: 3000 },
  { id: 'gravity', name: 'GRAVITY WELL', goal: 'Thirty turns of the spinner', need: 30, time: 40, award: 150000, step: 3000 },
];

/** The shots Comet Chase lights, in order: it sweeps across the table and back. */
export const COMET_ROUTE = ['leftRamp', 'rightOrbit', 'rightRamp', 'leftOrbit'];

export const ALIGNMENT_TIME = 45;
const SHOTS_TO_RELIGHT = 2;

export function createMissions() {
  return {
    done: MISSIONS.map(() => false),
    active: -1,
    progress: 0,
    timeLeft: 0,
    ready: true,        // the saucer is lit to start the next mission
    relight: 0,         // ramp shots made toward relighting it
    completed: 0,
    alignment: 0,       // seconds of Grand Alignment left
  };
}

export function activeMission(missions) {
  return missions.active >= 0 ? MISSIONS[missions.active] : null;
}

export function nextMission(missions) {
  const index = missions.done.indexOf(false);
  return index >= 0 ? MISSIONS[index] : null;
}

export function startNextMission(missions) {
  const index = missions.done.indexOf(false);
  if (index < 0) return null;
  missions.active = index;
  missions.progress = 0;
  missions.timeLeft = MISSIONS[index].time;
  missions.ready = false;
  missions.relight = 0;
  return MISSIONS[index];
}

/** True when the running mission is the one named and, for Comet Chase, the shot is the lit one. */
export function missionWants(missions, missionId, shotId = null) {
  const mission = activeMission(missions);
  if (!mission || mission.id !== missionId) return false;
  return missionId !== 'comet' || COMET_ROUTE[missions.progress] === shotId;
}

/** Counts one step of the running mission. Returns 'done' when that finishes it, 'all' when it was the fourth. */
export function advanceMission(missions) {
  const mission = activeMission(missions);
  missions.progress++;
  if (missions.progress < mission.need) return null;
  missions.done[missions.active] = true;
  missions.active = -1;
  missions.completed++;
  if (missions.done.every(Boolean)) {
    missions.alignment = ALIGNMENT_TIME;
    return 'all';
  }
  return 'done';
}

/** A ramp shot outside a mission works toward relighting the saucer. */
export function countTowardRelight(missions) {
  if (missions.ready || missions.active >= 0 || missions.alignment > 0) return false;
  missions.relight++;
  if (missions.relight < SHOTS_TO_RELIGHT) return false;
  missions.ready = true;
  return true;
}

/** Runs the clocks. Returns 'expired' when a mission runs out and 'alignmentOver' when Grand Alignment ends. */
export function tickMissions(missions, dt) {
  if (missions.alignment > 0) {
    missions.alignment -= dt;
    if (missions.alignment > 0) return null;
    missions.alignment = 0;
    missions.done.fill(false);
    missions.ready = true;
    return 'alignmentOver';
  }
  if (missions.active < 0) return null;
  missions.timeLeft -= dt;
  if (missions.timeLeft > 0) return null;
  missions.active = -1;
  missions.relight = 0;
  return 'expired';
}

// The playfield's inserts: every lamp set in the table. A lamp is drawn dark when off and glowing when lit;
// the shot arrows take their colour from the rule that lit them, so the table shows what to shoot next.

import { TOP_LANE_SPOTS, INLANE_SPOTS, OUTLANE_SPOTS, MISSION_RING, SAUCER_SPOT, DROP_TARGET_ROW, SPINNER_SPOT } from '../table/layout.js';
import { MISSIONS } from '../rules/missions.js';
import { ballSaveActive } from '../rules/ballSave.js';
import { BONUS_MAX_MULTIPLIER } from '../rules/bonus.js';
import { COLORS } from './palette.js';
import { withAlpha, drawGlow, drawLabel, blink, roundedRect } from './brush.js';

/** Where each shot's arrow sits and which way it points (radians, 0 = up the table). */
const SHOT_ARROWS = {
  leftOrbit: { x: 112, y: 640, turn: -0.4 },
  leftRamp: { x: 194, y: 604, turn: -0.06 },
  rightRamp: { x: 410, y: 604, turn: 0.06 },
  rightOrbit: { x: 492, y: 640, turn: 0.4 },
};

// While no game is on, the lamps run a show of their own: waves of light climb the table from the flippers,
// bending outward as they go. `showTime` is the clock of the show, or -1 while a game is being played.
let showTime = -1;
const inShow = (x, y) => showTime >= 0 && Math.sin(showTime * 4.4 + y * 0.017 - Math.abs(x - 302) * 0.011) > 0.6;

function drawArrowInsert(ctx, arrow, color, lit) {
  lit = lit || inShow(arrow.x, arrow.y);
  ctx.save();
  ctx.translate(arrow.x, arrow.y);
  ctx.rotate(arrow.turn);
  ctx.beginPath();
  ctx.moveTo(0, -19);
  ctx.lineTo(15, 12);
  ctx.lineTo(0, 5);
  ctx.lineTo(-15, 12);
  ctx.closePath();
  ctx.fillStyle = lit ? color : withAlpha(color, 0.16);
  ctx.fill();
  ctx.strokeStyle = lit ? '#ffffff' : withAlpha(COLORS.brass, 0.6);
  ctx.lineWidth = lit ? 2 : 1.2;
  ctx.stroke();
  ctx.restore();
  if (lit) drawGlow(ctx, arrow.x, arrow.y, 44, color, 0.9);
}

function drawRoundInsert(ctx, x, y, radius, color, lit) {
  lit = lit || inShow(x, y);
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = lit ? color : withAlpha(color, 0.14);
  ctx.fill();
  ctx.strokeStyle = lit ? '#ffffff' : withAlpha(COLORS.brass, 0.6);
  ctx.lineWidth = 1.3;
  ctx.stroke();
  if (lit) drawGlow(ctx, x, y, radius * 3, color, 0.8);
}

function drawTextInsert(ctx, text, x, y, width, color, lit) {
  lit = lit || inShow(x, y);
  roundedRect(ctx, x - width / 2, y - 9, width, 18, 5);
  ctx.fillStyle = lit ? color : withAlpha(color, 0.14);
  ctx.fill();
  ctx.strokeStyle = lit ? '#ffffff' : withAlpha(COLORS.brass, 0.55);
  ctx.lineWidth = 1.2;
  ctx.stroke();
  drawLabel(ctx, text, x, y + 1, 11, lit ? '#101010' : withAlpha(COLORS.brassLight, 0.75), { spacing: 1 });
  if (lit) drawGlow(ctx, x, y, width * 0.8, color, 0.6);
}

function drawShotArrows(ctx, game, lamps) {
  const flashing = blink(game.time, 0.36);
  for (const [shotId, arrow] of Object.entries(SHOT_ARROWS)) {
    const lamp = lamps[shotId];
    const mech = shotId.endsWith('Ramp') ? game.table.ramps : game.table.orbits;
    const justHit = mech[shotId.startsWith('left') ? 0 : 1].flash > 0.5;
    const restColor = shotId.endsWith('Ramp') ? COLORS.amber : COLORS.cyan;
    drawArrowInsert(ctx, arrow, lamp ? lamp.color : restColor, (lamp && flashing) || justHit);
    if (lamp) drawLabel(ctx, lamp.why, arrow.x, arrow.y + 26, 10, lamp.color, { outline: 'rgba(0,0,0,0.8)', outlineWidth: 3 });
  }
}

function drawLaneInserts(ctx, game, lamps) {
  const { lanes } = game.table;
  TOP_LANE_SPOTS.forEach(([x, y], index) => {
    const skill = game.skillShot.live && index === game.skillShot.lane && lamps.topLanes;
    drawRoundInsert(ctx, x, y + 2, 10, skill ? COLORS.pink : COLORS.amber, lanes.topLit[index] || (skill && blink(game.time, 0.3)));
  });
  for (const side of ['left', 'right']) {
    const otherRamp = side === 'left' ? 'right' : 'left';
    drawRoundInsert(ctx, INLANE_SPOTS[side][0], INLANE_SPOTS[side][1], 9, COLORS.amber, game.crossRamp[otherRamp] > 0);
  }
  drawTextInsert(ctx, 'KICK', OUTLANE_SPOTS.left[0], OUTLANE_SPOTS.left[1] - 30, 34, COLORS.green, lanes.kickbackLit || lanes.kickbackFlash > 0);
  drawTextInsert(ctx, 'GATE', OUTLANE_SPOTS.right[0], OUTLANE_SPOTS.right[1] - 30, 34, COLORS.cyan, lanes.gateLit || lanes.gateFlash > 0);
}

function drawSaucerInserts(ctx, game, lamps) {
  const { x, y } = SAUCER_SPOT;
  const lamp = lamps.saucer;
  const flashing = blink(game.time, 0.36);
  if (lamp && flashing) drawGlow(ctx, x, y, 46, lamp.color, 1);
  const { multiball, missions } = game;
  const missionLit = missions.ready && missions.active < 0 && missions.alignment <= 0 && game.phase === 'play';
  // The lamps sit above the hole, in the clear field under the planets: the targets are close below it.
  drawTextInsert(ctx, 'MISSION', x + 4, y - 68, 58, COLORS.cyan, missionLit && flashing);
  drawTextInsert(ctx, 'LOCK', x + 4, y - 49, 44, COLORS.green, multiball.lockLit && !flashing);
  for (let lock = 0; lock < 2; lock++) {
    drawRoundInsert(ctx, x + 4 + (lock ? 32 : -32), y - 49, 6, COLORS.green, multiball.locked > lock || multiball.active);
  }
}

function drawTargetInserts(ctx, game, lamps) {
  const lamp = lamps.dropTargets;
  DROP_TARGET_ROW.xs.forEach((x, index) => {
    const down = game.table.drops.targets[index].down;
    drawRoundInsert(ctx, x + DROP_TARGET_ROW.width / 2, DROP_TARGET_ROW.y + 22, 7, lamp ? lamp.color : COLORS.amber, down || (lamp && blink(game.time + index * 0.09, 0.5)));
  });
  const spinnerLamp = lamps.spinner;
  drawArrowInsert(ctx, { x: (SPINNER_SPOT.x0 + SPINNER_SPOT.x1) / 2 - 6, y: SPINNER_SPOT.y + 58, turn: 0.22 }, spinnerLamp ? spinnerLamp.color : COLORS.amber, spinnerLamp && blink(game.time, 0.3));
}

/** Four lamps round the dial, one a mission: steady when finished, flashing while it runs. The hub lights for Grand Alignment. */
function drawMissionRing(ctx, game) {
  const { missions } = game;
  const colors = [COLORS.amber, COLORS.cyan, COLORS.rose, COLORS.teal];
  MISSIONS.forEach((mission, index) => {
    const angle = -Math.PI / 2 + (index * Math.PI) / 2;
    const x = MISSION_RING.x + Math.cos(angle) * MISSION_RING.r;
    const y = MISSION_RING.y + Math.sin(angle) * MISSION_RING.r;
    const lit = missions.done[index] || (missions.active === index && blink(game.time, 0.4)) || (missions.alignment > 0 && blink(game.time + index * 0.1, 0.4));
    drawRoundInsert(ctx, x, y, 13, colors[index], lit);
    drawLabel(ctx, mission.name[0], x, y + 1, 13, lit ? '#101010' : withAlpha(COLORS.brassLight, 0.7));
  });
  const aligned = missions.alignment > 0;
  drawRoundInsert(ctx, MISSION_RING.x, MISSION_RING.y, 19, COLORS.brassLight, aligned && blink(game.time, 0.24));
  drawLabel(ctx, 'ALIGN', MISSION_RING.x, MISSION_RING.y + 1, 10, aligned ? '#101010' : withAlpha(COLORS.brassLight, 0.8));
}

function drawBonusRow(ctx, game) {
  for (let step = 2; step <= BONUS_MAX_MULTIPLIER; step++) {
    const x = 302 + (step - 4) * 30;
    const y = 772 + Math.abs(step - 4) * 7;
    drawRoundInsert(ctx, x, y, 10, COLORS.amber, game.bonusX >= step);
    drawLabel(ctx, `${step}X`, x, y + 1, 9.5, game.bonusX >= step ? '#101010' : withAlpha(COLORS.brassLight, 0.75));
  }
  const saving = ballSaveActive(game.ballSave) && game.phase === 'play';
  const lit = (saving && blink(game.time, 0.5)) || game.extraBalls > 0 || inShow(302, 872);
  roundedRect(ctx, 302 - 44, 872 - 12, 88, 24, 6);
  ctx.fillStyle = lit ? COLORS.green : withAlpha(COLORS.green, 0.14);
  ctx.fill();
  ctx.strokeStyle = lit ? '#ffffff' : withAlpha(COLORS.brass, 0.55);
  ctx.lineWidth = 1.2;
  ctx.stroke();
  drawLabel(ctx, 'SHOOT AGAIN', 302, 873, 11.5, lit ? '#101010' : withAlpha(COLORS.brassLight, 0.75));
  if (lit) drawGlow(ctx, 302, 872, 64, COLORS.green, 0.6);
}

export function drawInserts(ctx, game, lamps) {
  showTime = game.phase === 'attract' || game.phase === 'over' ? game.time : -1;
  drawMissionRing(ctx, game);
  drawBonusRow(ctx, game);
  drawShotArrows(ctx, game, lamps);
  drawLaneInserts(ctx, game, lamps);
  drawSaucerInserts(ctx, game, lamps);
  drawTargetInserts(ctx, game, lamps);
}

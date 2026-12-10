// Rollover lanes: the three top lanes, the two inlanes that feed the flippers and the two outlanes that
// drain. The left outlane has a kickback that fires the ball back into play while it is lit.

import { TOP_LANE_SPOTS, INLANE_SPOTS, OUTLANE_SPOTS, KICKBACK_SPOT } from './layout.js';

const SENSOR_RADIUS = 15;
const KICKBACK_SPEED = 2000;

export function createLanes() {
  const sensors = [
    ...TOP_LANE_SPOTS.map(([x, y], index) => ({ key: `top${index}`, type: 'topLane', index, x, y })),
    ...['left', 'right'].map((side) => ({ key: `in-${side}`, type: 'inlane', side, x: INLANE_SPOTS[side][0], y: INLANE_SPOTS[side][1] })),
    ...['left', 'right'].map((side) => ({ key: `out-${side}`, type: 'outlane', side, x: OUTLANE_SPOTS[side][0], y: OUTLANE_SPOTS[side][1] })),
  ];
  return { sensors, topLit: [false, false, false], kickbackLit: true, kickbackFlash: 0 };
}

/** Fires each rollover once as the ball arrives over it, and the kickback when it is lit. */
export function watchLanes(table, ball) {
  const lanes = table.lanes;
  for (const sensor of lanes.sensors) {
    const over = Math.hypot(ball.x - sensor.x, ball.y - sensor.y) < SENSOR_RADIUS;
    if (over && !ball.zones[sensor.key]) {
      table.events.push({ type: sensor.type, side: sensor.side, index: sensor.index, x: sensor.x, y: sensor.y });
    }
    ball.zones[sensor.key] = over;
  }
  if (lanes.kickbackLit && Math.hypot(ball.x - KICKBACK_SPOT[0], ball.y - KICKBACK_SPOT[1]) < SENSOR_RADIUS) {
    lanes.kickbackLit = false;
    lanes.kickbackFlash = 1;
    ball.x = KICKBACK_SPOT[0];
    ball.vx = 0;
    ball.vy = -KICKBACK_SPEED;
    table.events.push({ type: 'kickback', x: ball.x, y: ball.y });
  }
}

/** Lane change: the flipper buttons shift which top lanes are lit, so the player can steer the unlit one under the ball. */
export function rotateTopLanes(lanes, direction) {
  if (direction < 0) lanes.topLit.push(lanes.topLit.shift());
  else lanes.topLit.unshift(lanes.topLit.pop());
}

export function coolLanes(table, dt) {
  table.lanes.kickbackFlash = Math.max(0, table.lanes.kickbackFlash - dt * 3);
}

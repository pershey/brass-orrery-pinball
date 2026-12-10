// The ramps as they look from above: a steel flap and a steep coloured entry plate, then a clear plastic
// channel between two wire rails that crosses over the table. Painted once, and drawn above the balls that
// roll underneath it.

import { COLORS } from './palette.js';
import { withAlpha, drawLabel } from './brush.js';
import { SHAPES } from '../table/layout.js';

export const RAMP_COLORS = { left: COLORS.amber, right: COLORS.teal };
const RAIL_GAUGE = 14;   // half the distance between the two wires

/** The two wires of a rail: the route shifted to each side. */
function offsetRail(rail, offset) {
  return rail.map((point, i) => {
    const before = rail[Math.max(0, i - 1)];
    const after = rail[Math.min(rail.length - 1, i + 1)];
    const length = Math.hypot(after.x - before.x, after.y - before.y) || 1;
    return [point.x - ((after.y - before.y) / length) * offset, point.y + ((after.x - before.x) / length) * offset];
  });
}

function traceRail(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points) ctx.lineTo(x, y);
}

function fillShape(ctx, points, fill) {
  traceRail(ctx, points);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

/**
 * The way onto a ramp, fitted to the walls that make it: a steel flap that lies open on the playfield below
 * the end of the short inner wall, then the coloured plate that climbs between that wall and the island.
 */
function paintEntryPlate(ctx, ramp, color) {
  const [, islandTip, islandTop] = SHAPES[`${ramp.side}Island`];
  const [wallEnd, wallTop] = SHAPES[`${ramp.side}RampWall`];
  const mouthY = ramp.mouth[1];
  const topY = wallTop[1];
  // Where the island's inner edge and the inner wall (carried on past its end, flaring open) are at a height.
  const islandX = (y) => islandTip[0] + ((islandTop[0] - islandTip[0]) * (islandTip[1] - y)) / (islandTip[1] - islandTop[1]);
  const flare = (wallEnd[0] - wallTop[0]) * 2.5;
  const wallX = (y) => (y <= wallEnd[1]
    ? wallTop[0] + ((wallEnd[0] - wallTop[0]) * (y - topY)) / (wallEnd[1] - topY)
    : wallEnd[0] + (flare * (y - wallEnd[1])) / (mouthY - wallEnd[1]));
  const across = (y) => [[islandX(y), y], [wallX(y), y]];
  const [flapLeft, flapRight] = across(mouthY);
  const [plateLeft, plateRight] = across(wallEnd[1]);

  const steel = ctx.createLinearGradient(0, mouthY, 0, wallEnd[1]);
  steel.addColorStop(0, withAlpha(COLORS.steel, 0.5));
  steel.addColorStop(0.2, withAlpha(COLORS.steel, 0.22));
  steel.addColorStop(1, withAlpha(color, 0.4));
  fillShape(ctx, [flapLeft, plateLeft, plateRight, flapRight], steel);
  const plate = ctx.createLinearGradient(0, wallEnd[1], 0, topY);
  plate.addColorStop(0, withAlpha(color, 0.45));
  plate.addColorStop(1, withAlpha(color, 0.85));
  fillShape(ctx, [plateLeft, [islandX(topY), topY], [wallX(topY), topY], plateRight], plate);

  // The flap's bright front lip, the seam where the plate begins, and chevrons pointing up the ramp.
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = withAlpha('#ffffff', 0.8);
  ctx.lineWidth = 2.5;
  traceRail(ctx, [flapLeft, flapRight]);
  ctx.stroke();
  ctx.strokeStyle = withAlpha('#0b1020', 0.55);
  ctx.lineWidth = 2;
  traceRail(ctx, [plateLeft, plateRight]);
  ctx.stroke();
  ctx.strokeStyle = withAlpha('#ffffff', 0.85);
  ctx.lineWidth = 3;
  for (const y of [mouthY - 16, wallEnd[1] - 10, topY + 12]) {
    const [[left], [right]] = across(y);
    const reach = (right - left) * 0.3;
    traceRail(ctx, [[(left + right) / 2 - reach, y + 9], [(left + right) / 2, y - 3], [(left + right) / 2 + reach, y + 9]]);
    ctx.stroke();
  }
}

function paintRail(ctx, ramp, color) {
  const centre = ramp.rail.map((point) => [point.x, point.y]);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Shadow on the playfield below, then the tinted clear channel.
  ctx.save();
  ctx.translate(5, 7);
  traceRail(ctx, centre);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = RAIL_GAUGE * 2 + 4;
  ctx.stroke();
  ctx.restore();
  traceRail(ctx, centre);
  ctx.strokeStyle = withAlpha(color, 0.3);
  ctx.lineWidth = RAIL_GAUGE * 2;
  ctx.stroke();
  // Cross ties, then the two wires.
  ctx.strokeStyle = withAlpha(COLORS.steel, 0.55);
  ctx.lineWidth = 2;
  const left = offsetRail(ramp.rail, -RAIL_GAUGE);
  const right = offsetRail(ramp.rail, RAIL_GAUGE);
  for (let i = 3; i < left.length; i += 5) {
    ctx.beginPath();
    ctx.moveTo(left[i][0], left[i][1]);
    ctx.lineTo(right[i][0], right[i][1]);
    ctx.stroke();
  }
  for (const wire of [left, right]) {
    traceRail(ctx, wire);
    ctx.strokeStyle = '#141a24';
    ctx.lineWidth = 5.5;
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.strokeStyle = withAlpha('#ffffff', 0.7);
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  // The open end, where the ball drops to the inlane.
  const end = centre[centre.length - 1];
  ctx.beginPath();
  ctx.arc(end[0], end[1], RAIL_GAUGE + 1, 0, Math.PI);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.5;
  ctx.stroke();
}

export function paintRamps(ctx, ramps) {
  for (const ramp of ramps) {
    const color = RAMP_COLORS[ramp.side];
    paintEntryPlate(ctx, ramp, color);
    paintRail(ctx, ramp, color);
    const labelX = ramp.side === 'left' ? 84 : 520;
    drawLabel(ctx, 'RAMP', labelX, 500, 19, '#ffffff', { rotate: -Math.PI / 2, spacing: 5, outline: 'rgba(0,0,0,0.8)', outlineWidth: 5 });
  }
}

// The ramps as they look from above: a steep coloured entry plate on the playfield, then a clear plastic
// channel between two wire rails that crosses over the table. Painted once, and drawn above the balls that
// roll underneath it.

import { COLORS } from './palette.js';
import { withAlpha, drawLabel } from './brush.js';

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

function paintEntryPlate(ctx, ramp, color) {
  const [mx, my] = ramp.mouth;
  const [tx, ty] = ramp.top;
  const sideX = -ramp.upY * 20;
  const sideY = ramp.upX * 20;
  const plate = ctx.createLinearGradient(mx, my, tx, ty);
  plate.addColorStop(0, withAlpha(color, 0.25));
  plate.addColorStop(1, withAlpha(color, 0.75));
  ctx.fillStyle = plate;
  ctx.beginPath();
  ctx.moveTo(mx - sideX, my - sideY);
  ctx.lineTo(tx - sideX, ty - sideY);
  ctx.lineTo(tx + sideX, ty + sideY);
  ctx.lineTo(mx + sideX, my + sideY);
  ctx.closePath();
  ctx.fill();
  // Chevrons pointing up the ramp.
  ctx.strokeStyle = withAlpha('#ffffff', 0.85);
  ctx.lineWidth = 3;
  for (const along of [0.2, 0.45, 0.7]) {
    const cx = mx + (tx - mx) * along;
    const cy = my + (ty - my) * along;
    ctx.beginPath();
    ctx.moveTo(cx - sideX * 0.55 - ramp.upX * -8, cy - sideY * 0.55 - ramp.upY * -8);
    ctx.lineTo(cx + ramp.upX * 6, cy + ramp.upY * 6);
    ctx.lineTo(cx + sideX * 0.55 - ramp.upX * -8, cy + sideY * 0.55 - ramp.upY * -8);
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

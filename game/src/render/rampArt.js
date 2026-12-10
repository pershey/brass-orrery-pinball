// The ramps as they look from above. Each is made like the rest of the instrument: a tube of dark glass
// carried between two brass wires, graduated like the ring of an orrery, held by brass hoops, with starlight
// in the glass and the ramp's own colour glowing through it. A steel flap and a glass plate lead up to its
// mouth. The tube is painted once and drawn above the balls that roll underneath it; the lights that run
// along it are drawn every frame.

import { COLORS } from './palette.js';
import { withAlpha, drawLabel, drawGlow } from './brush.js';
import { SHAPES } from '../table/layout.js';
import { pointOnRail } from '../table/ramps.js';

export const RAMP_COLORS = { left: COLORS.amber, right: COLORS.teal };
const RAIL_GAUGE = 14;      // half the distance between the two wires
const HOOP_EVERY = 10;      // rail samples between two hoops
const RUNNING_LIGHTS = 8;   // lights travelling along each tube
const LIGHT_SPEED = 150;    // table units a second

/** The unit normal of the rail at a sample, pointing to the right of the direction of travel. */
function normalAt(rail, i) {
  const before = rail[Math.max(0, i - 1)];
  const after = rail[Math.min(rail.length - 1, i + 1)];
  const length = Math.hypot(after.x - before.x, after.y - before.y) || 1;
  return [-(after.y - before.y) / length, (after.x - before.x) / length];
}

/** The route shifted sideways: the two wires, and the lines of light and shade in the glass. */
function offsetRail(rail, offset) {
  return rail.map((point, i) => {
    const [nx, ny] = normalAt(rail, i);
    return [point.x + nx * offset, point.y + ny * offset];
  });
}

function trace(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points) ctx.lineTo(x, y);
}

function fillShape(ctx, points, fill) {
  trace(ctx, points);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

/** Strokes the current path as a thin brass wire or band: a dark bed, the metal, and a line of light. */
function strokeBrassWire(ctx, width) {
  ctx.strokeStyle = '#1c1206';
  ctx.lineWidth = width + 2.2;
  ctx.stroke();
  ctx.strokeStyle = COLORS.brass;
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.strokeStyle = withAlpha(COLORS.brassLight, 0.9);
  ctx.lineWidth = Math.max(0.8, width * 0.3);
  ctx.stroke();
}

function rivet(ctx, x, y, radius = 2.6) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#1c1206';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, radius - 0.8, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.brass;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x - radius * 0.25, y - radius * 0.3, radius * 0.35, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.brassLight;
  ctx.fill();
}

/** A small repeatable source of numbers, so the stars in the glass are the same every time. */
function scatter(seed) {
  let state = seed >>> 0;
  return () => (state = (state * 1664525 + 1013904223) >>> 0) / 4294967296;
}

/**
 * The way onto a ramp, fitted to the walls that make it: a steel flap that lies open on the playfield below
 * the end of the short inner wall, then a plate of dark glass that climbs between that wall and the island to
 * the mouth of the tube, lit from within by the ramp's colour.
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
  // The two edges at a height, left one first (the island is on the outside of either ramp).
  const across = (y) => [[Math.min(islandX(y), wallX(y)), y], [Math.max(islandX(y), wallX(y)), y]];
  const [flapLeft, flapRight] = across(mouthY);
  const [plateLeft, plateRight] = across(wallEnd[1]);
  const [topLeft, topRight] = across(topY);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // The flap: brushed steel, brightest at its front lip, with the grain of the brushing across it.
  const steel = ctx.createLinearGradient(0, mouthY, 0, wallEnd[1]);
  steel.addColorStop(0, withAlpha(COLORS.steel, 0.62));
  steel.addColorStop(0.35, withAlpha('#8d98b4', 0.4));
  steel.addColorStop(1, withAlpha('#39406a', 0.55));
  fillShape(ctx, [flapLeft, plateLeft, plateRight, flapRight], steel);
  ctx.strokeStyle = withAlpha('#ffffff', 0.1);
  ctx.lineWidth = 0.8;
  for (let y = mouthY - 5; y > wallEnd[1] + 3; y -= 5) {
    const [[left], [right]] = across(y);
    trace(ctx, [[left + 3, y], [right - 3, y]]);
    ctx.stroke();
  }

  // The plate: night-dark glass, with the tube's light spilling down it from the mouth.
  fillShape(ctx, [plateLeft, topLeft, topRight, plateRight], 'rgba(6,8,30,0.82)');
  const spill = ctx.createLinearGradient(0, wallEnd[1], 0, topY);
  spill.addColorStop(0, withAlpha(color, 0.05));
  spill.addColorStop(0.6, withAlpha(color, 0.3));
  spill.addColorStop(1, withAlpha(color, 0.7));
  fillShape(ctx, [plateLeft, topLeft, topRight, plateRight], spill);

  // Chevrons of light pointing up the ramp, brighter the nearer the mouth.
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = 9;
  [[mouthY - 17, 0.55], [wallEnd[1] - 11, 0.8], [topY + 13, 1]].forEach(([y, glow]) => {
    const [[left], [right]] = across(y);
    const middle = (left + right) / 2;
    const reach = (right - left) * 0.29;
    const chevron = [[middle - reach, y + 9], [middle, y - 3], [middle + reach, y + 9]];
    trace(ctx, chevron);
    ctx.strokeStyle = withAlpha(color, glow);
    ctx.lineWidth = 4;
    ctx.stroke();
    trace(ctx, chevron);
    ctx.strokeStyle = withAlpha('#fffbe8', 0.85 * glow);
    ctx.lineWidth = 1.4;
    ctx.stroke();
  });
  ctx.restore();

  // The flap's bright lip with its two rivets, and the brass bar where the glass begins.
  trace(ctx, [flapLeft, flapRight]);
  ctx.strokeStyle = withAlpha('#ffffff', 0.85);
  ctx.lineWidth = 2.2;
  ctx.stroke();
  rivet(ctx, flapLeft[0] + 7, mouthY - 7, 2.2);
  rivet(ctx, flapRight[0] - 7, mouthY - 7, 2.2);
  trace(ctx, [plateLeft, plateRight]);
  strokeBrassWire(ctx, 2.6);

  // The mouth of the tube: a dark opening under a brass hoop.
  const middle = (topLeft[0] + topRight[0]) / 2;
  const half = (topRight[0] - topLeft[0]) / 2;
  ctx.beginPath();
  ctx.ellipse(middle, topY, half - 2, 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(2,3,10,0.85)';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(middle, topY, half - 2, 8, 0, 0, Math.PI * 2);
  ctx.strokeStyle = withAlpha(color, 0.7);
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function paintTube(ctx, ramp, color) {
  const { rail } = ramp;
  const centre = rail.map((point) => [point.x, point.y]);
  const left = offsetRail(rail, -RAIL_GAUGE);
  const right = offsetRail(rail, RAIL_GAUGE);
  const top = Math.min(...rail.map((point) => point.y));
  const bottom = Math.max(...rail.map((point) => point.y));
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Its shadow on the playfield below, and the colour it throws around itself.
  ctx.save();
  ctx.translate(6, 9);
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 8;
  trace(ctx, centre);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = RAIL_GAUGE * 2 + 2;
  ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = 16;
  trace(ctx, centre);
  ctx.strokeStyle = withAlpha(color, 0.22);
  ctx.lineWidth = RAIL_GAUGE * 2 + 4;
  ctx.stroke();
  ctx.restore();

  // The glass: dark as the sky, tinted more deeply toward the top of the arch.
  ctx.lineCap = 'butt';
  trace(ctx, centre);
  ctx.strokeStyle = 'rgba(5,7,30,0.7)';
  ctx.lineWidth = RAIL_GAUGE * 2;
  ctx.stroke();
  // The colour is added as light, so the glass glows instead of going muddy.
  const tint = ctx.createLinearGradient(0, bottom, 0, top);
  tint.addColorStop(0, withAlpha(color, 0.07));
  tint.addColorStop(1, withAlpha(color, 0.3));
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  trace(ctx, centre);
  ctx.strokeStyle = tint;
  ctx.lineWidth = RAIL_GAUGE * 2;
  ctx.stroke();
  // A brighter thread of it down the middle of the tube.
  trace(ctx, centre);
  ctx.strokeStyle = withAlpha(color, 0.14);
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.restore();
  // The roundness of the tube: a line of light along one side and of shade along the other.
  trace(ctx, offsetRail(rail, -RAIL_GAUGE + 5));
  ctx.strokeStyle = 'rgba(255,255,255,0.13)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  trace(ctx, offsetRail(rail, RAIL_GAUGE - 4.5));
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.lineCap = 'round';

  // Starlight caught in the glass.
  const random = scatter(ramp.side === 'left' ? 1543 : 2767);
  for (let i = 2; i < rail.length - 2; i++) {
    for (let star = 0; star < 2; star++) {
      const [nx, ny] = normalAt(rail, i);
      const across = (random() * 2 - 1) * (RAIL_GAUGE - 4);
      const along = random() * 6 - 3;
      const size = 0.45 + random() * 0.75;
      ctx.beginPath();
      ctx.arc(rail[i].x + nx * across - ny * along, rail[i].y + ny * across + nx * along, size, 0, Math.PI * 2);
      ctx.fillStyle = withAlpha(random() < 0.3 ? color : '#ffffff', 0.25 + random() * 0.55);
      ctx.fill();
    }
  }

  // The graduations of an instrument's ring, engraved inside each wire: a longer mark every fifth.
  ctx.strokeStyle = withAlpha(COLORS.brassLight, 0.5);
  ctx.lineWidth = 1;
  for (let i = 1; i < rail.length - 1; i++) {
    const [nx, ny] = normalAt(rail, i);
    const depth = i % 5 === 0 ? 6 : 3;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(rail[i].x + nx * side * (RAIL_GAUGE - 1.5), rail[i].y + ny * side * (RAIL_GAUGE - 1.5));
      ctx.lineTo(rail[i].x + nx * side * (RAIL_GAUGE - 1.5 - depth), rail[i].y + ny * side * (RAIL_GAUGE - 1.5 - depth));
      ctx.stroke();
    }
  }

  // The two brass wires.
  for (const wire of [left, right]) {
    trace(ctx, wire);
    strokeBrassWire(ctx, 3.4);
  }

  // The hoops that hold the tube, each riveted to both wires and set with a jewel of the ramp's colour.
  for (let i = HOOP_EVERY; i < rail.length - 1; i += HOOP_EVERY) {
    const [nx, ny] = normalAt(rail, i);
    const reach = RAIL_GAUGE + 3;
    const ends = [[rail[i].x - nx * reach, rail[i].y - ny * reach], [rail[i].x + nx * reach, rail[i].y + ny * reach]];
    trace(ctx, ends);
    strokeBrassWire(ctx, 3);
    for (const [x, y] of ends) rivet(ctx, x, y);
    ctx.beginPath();
    ctx.arc(rail[i].x, rail[i].y, 3.4, 0, Math.PI * 2);
    ctx.fillStyle = '#1c1206';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(rail[i].x, rail[i].y, 2.3, 0, Math.PI * 2);
    ctx.fillStyle = withAlpha(color, 0.75);
    ctx.fill();
  }

  // The open end, where the ball drops to the inlane: a brass cup.
  const last = rail.length - 1;
  const [ex, ey] = centre[last];
  const [nx, ny] = normalAt(rail, last);
  const heading = Math.atan2(-nx, ny);   // the direction of travel at the end of the rail
  ctx.beginPath();
  ctx.arc(ex, ey, RAIL_GAUGE, heading - Math.PI / 2, heading + Math.PI / 2);
  strokeBrassWire(ctx, 3.4);
  rivet(ctx, ex + Math.cos(heading) * RAIL_GAUGE, ey + Math.sin(heading) * RAIL_GAUGE);
}

export function paintRamps(ctx, ramps) {
  for (const ramp of ramps) {
    const color = RAMP_COLORS[ramp.side];
    paintEntryPlate(ctx, ramp, color);
    paintTube(ctx, ramp, color);
    const labelX = ramp.side === 'left' ? 84 : 520;
    drawLabel(ctx, 'RAMP', labelX, 500, 14, withAlpha(COLORS.brassLight, 0.95), {
      rotate: -Math.PI / 2, spacing: 6, outline: 'rgba(3,4,14,0.85)', outlineWidth: 4,
    });
  }
}

const spot = { x: 0, y: 0 };

/**
 * The lights that run along each tube, from its mouth to its open end. They glow softly all the time, burn
 * bright while the ramp is a lit shot, and the whole tube flares when a ball has just gone up it.
 */
export function drawRampLights(ctx, game, lamps) {
  for (const ramp of game.table.ramps) {
    const color = RAMP_COLORS[ramp.side];
    const lit = Boolean(lamps[`${ramp.side}Ramp`]);
    if (ramp.flash > 0) {
      ctx.save();
      ctx.lineCap = 'butt';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(ramp.rail[0].x, ramp.rail[0].y);
      for (const point of ramp.rail) ctx.lineTo(point.x, point.y);
      ctx.strokeStyle = withAlpha(color, 0.4 * ramp.flash);
      ctx.lineWidth = RAIL_GAUGE * 2 - 6;
      ctx.stroke();
      ctx.restore();
    }
    const gap = ramp.railLength / RUNNING_LIGHTS;
    const lead = (game.time * LIGHT_SPEED) % gap;
    for (let light = 0; light < RUNNING_LIGHTS; light++) {
      pointOnRail(ramp, lead + light * gap, spot);
      drawGlow(ctx, spot.x, spot.y, lit ? 13 : 9, color, lit ? 1 : 0.45);
      ctx.beginPath();
      ctx.arc(spot.x, spot.y, lit ? 2.2 : 1.5, 0, Math.PI * 2);
      ctx.fillStyle = withAlpha('#fffbe8', lit ? 0.95 : 0.6);
      ctx.fill();
    }
  }
}

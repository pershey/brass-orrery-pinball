// The painted playfield: a window on deep space with the sun at its heart, engraved brass orbits, glass
// plastics, the brass rails and the lane names. None of it moves, so it is painted once into a layer.

import { ARCH, ORBIT_GUIDE, SHAPES, POSTS, SAUCER_SPOT, SHOOTER_LANE, BUMPER_SPOTS, MISSION_RING, DROP_TARGET_ROW } from '../table/layout.js';
import { COLORS } from './palette.js';
import { tracePoints, withAlpha, drawLabel, strokeBrass, paintSky, drawGlow } from './brush.js';

const SUN = BUMPER_SPOTS[2];
const CLOUDS = [
  [SUN.x, SUN.y, 330, COLORS.indigo, 0.85], [120, 520, 300, COLORS.ocean, 0.4], [540, 640, 320, COLORS.violet, 0.45],
  [300, 900, 300, COLORS.magenta, 0.25], [470, 150, 220, COLORS.magenta, 0.3],
];

function traceTableOutline(ctx) {
  ctx.beginPath();
  ctx.moveTo(20, 1000);
  ctx.lineTo(20, ARCH.cy);
  ctx.arc(ARCH.cx, ARCH.cy, ARCH.r, Math.PI, 2 * Math.PI);
  ctx.lineTo(620, 1000);
  ctx.closePath();
}

/** Brass orbits engraved round the sun, each with its tick marks, and the dial round the mission ring. */
function paintOrreryEngraving(ctx) {
  drawGlow(ctx, SUN.x, SUN.y, 170, COLORS.amber, 0.55);
  ctx.save();
  ctx.lineWidth = 1.6;
  for (const radius of [70, 122, 178, 240]) {
    ctx.strokeStyle = withAlpha(COLORS.brass, 0.42);
    ctx.setLineDash(radius % 4 === 2 ? [2, 8] : []);
    ctx.beginPath();
    ctx.arc(SUN.x, SUN.y, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  const dial = (x, y, inner, outer, ticks, alpha) => {
    ctx.strokeStyle = withAlpha(COLORS.brass, alpha);
    for (const radius of [inner, outer]) {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let tick = 0; tick < ticks; tick++) {
      const angle = (tick / ticks) * Math.PI * 2;
      const from = tick % 4 === 0 ? inner : (inner + outer) / 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(angle) * from, y + Math.sin(angle) * from);
      ctx.lineTo(x + Math.cos(angle) * outer, y + Math.sin(angle) * outer);
      ctx.stroke();
    }
  };
  dial(SUN.x, SUN.y, 286, 296, 96, 0.3);
  ctx.lineWidth = 2;
  dial(MISSION_RING.x, MISSION_RING.y, MISSION_RING.r + 30, MISSION_RING.r + 44, 48, 0.6);
  ctx.restore();
}

/** A plastic: tinted glass lit along its upper edge. */
function paintPlastic(ctx, points, tint = COLORS.plastic) {
  tracePoints(ctx, points, true);
  const ys = points.map((point) => point[1]);
  const shade = ctx.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys));
  shade.addColorStop(0, withAlpha(tint, 0.95));
  shade.addColorStop(1, withAlpha(COLORS.plasticDark, 0.95));
  ctx.fillStyle = shade;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(190,230,255,0.28)';
  ctx.lineWidth = 12;
  ctx.stroke();
  ctx.restore();
}

function paintPlastics(ctx) {
  paintPlastic(ctx, SHAPES.leftEdge.slice(1, 4));
  paintPlastic(ctx, SHAPES.rightShelf);
  paintPlastic(ctx, SHAPES.leftIsland);
  paintPlastic(ctx, SHAPES.rightIsland);
  paintPlastic(ctx, SHAPES.leftSling, '#7a2038');
  paintPlastic(ctx, SHAPES.rightSling, '#7a2038');
  // The apron: two brass plates that funnel a lost ball to the drain.
  for (const plate of [[[20, 880], [240, 1012], [20, 1012]], [[584, 880], [364, 1012], [584, 1012]]]) {
    tracePoints(ctx, plate, true);
    const metal = ctx.createLinearGradient(0, 880, 0, 1010);
    metal.addColorStop(0, '#7d5a22');
    metal.addColorStop(1, '#2c1c08');
    ctx.fillStyle = metal;
    ctx.fill();
  }
  // The corner plastics between the orbit guide and the top lanes.
  paintPlastic(ctx, [[178, 89.4], [245, 112], [245, 152], [232, 152], [232, 122], [170, 100]]);
  paintPlastic(ctx, [[462, 89.4], [395, 112], [395, 152], [408, 152], [408, 122], [470, 100]]);
}

function paintShooterLane(ctx) {
  ctx.fillStyle = withAlpha('#000000', 0.55);
  ctx.fillRect(SHOOTER_LANE.left, 350, 620 - SHOOTER_LANE.left, 650);
  ctx.strokeStyle = withAlpha(COLORS.brass, 0.5);
  ctx.lineWidth = 3;
  for (let y = 420; y < 900; y += 44) {
    ctx.beginPath();
    ctx.moveTo(592, y + 10);
    ctx.lineTo(602, y);
    ctx.lineTo(612, y + 10);
    ctx.stroke();
  }
}

function paintSaucerHole(ctx) {
  const { x, y } = SAUCER_SPOT;
  const hole = ctx.createRadialGradient(x, y, 2, x, y, 18);
  hole.addColorStop(0, '#000000');
  hole.addColorStop(0.75, '#04060c');
  hole.addColorStop(1, '#2b3c75');
  ctx.fillStyle = hole;
  ctx.beginPath();
  ctx.arc(x, y, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, 19, 0, Math.PI * 2);
  strokeBrass(ctx, 4);
}

function paintRails(ctx) {
  const chains = [
    SHAPES.leftEdge, SHAPES.rightShelf, SHAPES.rightApron, SHAPES.leftGuideDrop, SHAPES.rightGuideDrop,
    [...SHAPES.leftIsland, SHAPES.leftIsland[0]], [...SHAPES.rightIsland, SHAPES.rightIsland[0]],
    SHAPES.leftRampWall, SHAPES.rightRampWall, SHAPES.leftInlaneGuide, SHAPES.rightInlaneGuide,
    SHAPES.topLaneLeft, SHAPES.topLaneRight, ...SHAPES.topDividers, SHAPES.shooterDivider, SHAPES.shooterWall,
  ];
  for (const chain of chains) {
    tracePoints(ctx, chain);
    strokeBrass(ctx, 6);
  }
  ctx.beginPath();
  ctx.arc(ARCH.cx, ARCH.cy, ARCH.r, Math.PI, 2 * Math.PI);
  strokeBrass(ctx, 8);
  ctx.beginPath();
  ctx.arc(ARCH.cx, ARCH.cy, ORBIT_GUIDE.r, Math.PI, ORBIT_GUIDE.leftEnd);
  strokeBrass(ctx, 6);
  ctx.beginPath();
  ctx.arc(ARCH.cx, ARCH.cy, ORBIT_GUIDE.r, ORBIT_GUIDE.rightStart, ORBIT_GUIDE.rightEnd);
  strokeBrass(ctx, 6);
  // The shooter lane's one-way gate is a thin spring wire.
  tracePoints(ctx, SHAPES.shooterGate);
  ctx.strokeStyle = COLORS.steel;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // Rubber-ringed posts are orange; the bare studs at the mouths of the ramps and orbits are steel.
  for (const post of POSTS) {
    ctx.fillStyle = post.steel ? '#10141c' : '#2a0f08';
    ctx.beginPath();
    ctx.arc(post.x, post.y, post.r + 2.5, 0, Math.PI * 2);
    ctx.fill();
    const rubber = ctx.createRadialGradient(post.x - 2, post.y - 2, 0.5, post.x, post.y, post.r);
    rubber.addColorStop(0, post.steel ? '#ffffff' : '#ffc9a8');
    rubber.addColorStop(1, post.steel ? '#8d99ad' : COLORS.rubber);
    ctx.fillStyle = rubber;
    ctx.beginPath();
    ctx.arc(post.x, post.y, post.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintLabels(ctx) {
  const brass = withAlpha(COLORS.brassLight, 0.95);
  const edge = { outline: 'rgba(3,4,14,0.8)', outlineWidth: 4 };
  drawLabel(ctx, 'ORBIT', 43, 250, 17, brass, { rotate: -Math.PI / 2, spacing: 5, ...edge });
  drawLabel(ctx, 'ORBIT', 562, 330, 17, brass, { rotate: Math.PI / 2, spacing: 5, ...edge });
  drawLabel(ctx, 'SPINNER', 567, 596, 11, brass, { rotate: 1.36, spacing: 1, ...edge });
  drawLabel(ctx, 'OBSERVATORY', SAUCER_SPOT.x + 28, SAUCER_SPOT.y - 30, 12, brass, { align: 'right', spacing: 1.5, ...edge });
  drawLabel(ctx, 'STAR', 302, DROP_TARGET_ROW.y - 20, 12, brass, { spacing: 4, ...edge });
  drawLabel(ctx, 'DRAIN', 302, 984, 22, COLORS.red, { spacing: 7, ...edge });
  drawLabel(ctx, 'OUT', 41, 826, 11, COLORS.red, edge);
  drawLabel(ctx, 'OUT', 563, 826, 11, COLORS.red, edge);
}

export function paintPlayfield(ctx) {
  ctx.save();
  traceTableOutline(ctx);
  const deep = ctx.createRadialGradient(SUN.x, SUN.y, 30, 320, 560, 760);
  deep.addColorStop(0, '#1b1f6a');
  deep.addColorStop(0.5, COLORS.night);
  deep.addColorStop(1, COLORS.space);
  ctx.fillStyle = deep;
  ctx.fill();
  ctx.clip();
  paintSky(ctx, 640, 1000, CLOUDS, 380, 1609);
  paintOrreryEngraving(ctx);
  paintShooterLane(ctx);
  paintPlastics(ctx);
  paintSaucerHole(ctx);
  paintLabels(ctx);
  // The cabinet's walls throw a soft shadow in over the edge of the playfield.
  traceTableOutline(ctx);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 40;
  ctx.shadowColor = '#000000';
  ctx.shadowBlur = 30;
  ctx.stroke();
  ctx.restore();
  paintRails(ctx);
}

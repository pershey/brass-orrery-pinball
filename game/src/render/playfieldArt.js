// The painted playfield: midnight felt with an engraved orrery, the plastics, the brass rails and the lane
// names. None of it moves, so it is painted once into a layer.

import { ARCH, ORBIT_GUIDE, SHAPES, POSTS, SAUCER_SPOT, SHOOTER_LANE, BUMPER_SPOTS, MISSION_RING, DROP_TARGET_ROW } from '../table/layout.js';
import { createRng } from '../core/rng.js';
import { COLORS } from './palette.js';
import { tracePoints, withAlpha, drawLabel, strokeBrass } from './brush.js';

function traceTableOutline(ctx) {
  ctx.beginPath();
  ctx.moveTo(20, 1000);
  ctx.lineTo(20, ARCH.cy);
  ctx.arc(ARCH.cx, ARCH.cy, ARCH.r, Math.PI, 2 * Math.PI);
  ctx.lineTo(620, 1000);
  ctx.closePath();
}

function paintFelt(ctx) {
  const felt = ctx.createRadialGradient(320, 380, 40, 320, 520, 720);
  felt.addColorStop(0, '#1c3f8a');
  felt.addColorStop(0.45, COLORS.felt);
  felt.addColorStop(1, COLORS.feltDeep);
  ctx.fillStyle = felt;
  ctx.fill();
}

function paintStars(ctx) {
  const rng = createRng(1609);
  for (let i = 0; i < 260; i++) {
    const x = rng.range(20, 620);
    const y = rng.range(0, 1000);
    const size = rng.range(0.5, 1.9);
    ctx.fillStyle = withAlpha(rng.chance(0.2) ? COLORS.brassLight : '#cfe0ff', rng.range(0.25, 0.9));
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Engraved orbits around the sun bumper and a dial around the mission ring. */
function paintOrreryEngraving(ctx) {
  const sun = BUMPER_SPOTS[2];
  ctx.save();
  ctx.strokeStyle = withAlpha(COLORS.brass, 0.3);
  ctx.lineWidth = 1.6;
  for (const radius of [64, 112, 168, 232]) {
    ctx.setLineDash(radius % 3 === 1 ? [3, 7] : []);
    ctx.beginPath();
    ctx.arc(sun.x, sun.y, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.strokeStyle = withAlpha(COLORS.brass, 0.55);
  ctx.lineWidth = 2;
  for (const radius of [MISSION_RING.r + 30, MISSION_RING.r + 44]) {
    ctx.beginPath();
    ctx.arc(MISSION_RING.x, MISSION_RING.y, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let tick = 0; tick < 48; tick++) {
    const angle = (tick / 48) * Math.PI * 2;
    const inner = MISSION_RING.r + (tick % 4 === 0 ? 30 : 37);
    ctx.beginPath();
    ctx.moveTo(MISSION_RING.x + Math.cos(angle) * inner, MISSION_RING.y + Math.sin(angle) * inner);
    ctx.lineTo(MISSION_RING.x + Math.cos(angle) * (MISSION_RING.r + 44), MISSION_RING.y + Math.sin(angle) * (MISSION_RING.r + 44));
    ctx.stroke();
  }
  ctx.restore();
}

function paintPlastic(ctx, points, tint = COLORS.plastic) {
  tracePoints(ctx, points, true);
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const shade = ctx.createLinearGradient(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  shade.addColorStop(0, tint);
  shade.addColorStop(1, COLORS.plasticDark);
  ctx.fillStyle = shade;
  ctx.fill();
}

function paintPlastics(ctx) {
  paintPlastic(ctx, [[20, 420], [60, 600], [60, 640], [20, 680]]);
  paintPlastic(ctx, SHAPES.rightShelf);
  paintPlastic(ctx, SHAPES.leftIsland);
  paintPlastic(ctx, SHAPES.rightIsland);
  paintPlastic(ctx, SHAPES.leftSling, '#6a2030');
  paintPlastic(ctx, SHAPES.rightSling, '#6a2030');
  paintPlastic(ctx, [[20, 880], [240, 1012], [20, 1012]], COLORS.walnutLight);
  paintPlastic(ctx, [[584, 880], [364, 1012], [584, 1012]], COLORS.walnutLight);
  // The corner plastics between the orbit guide and the top lanes.
  paintPlastic(ctx, [[178, 89.4], [245, 112], [245, 152], [232, 152], [232, 122], [170, 100]]);
  paintPlastic(ctx, [[462, 89.4], [395, 112], [395, 152], [408, 152], [408, 122], [470, 100]]);
}

function paintShooterLane(ctx) {
  ctx.fillStyle = withAlpha('#000000', 0.45);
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
  hole.addColorStop(1, '#1b2c55');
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
  strokeBrass(ctx, 7);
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
  for (const post of POSTS) {
    ctx.fillStyle = '#2a0f08';
    ctx.beginPath();
    ctx.arc(post.x, post.y, post.r + 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.rubber;
    ctx.beginPath();
    ctx.arc(post.x, post.y, post.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintLabels(ctx) {
  const brass = withAlpha(COLORS.brassLight, 0.9);
  drawLabel(ctx, 'ORBIT', 43, 250, 17, brass, { rotate: -Math.PI / 2, spacing: 4 });
  drawLabel(ctx, 'ORBIT', 561, 440, 15, brass, { rotate: Math.PI / 2, spacing: 3 });
  drawLabel(ctx, 'SPINNER', 556, 546, 11, brass, { rotate: 1.35, spacing: 1 });
  drawLabel(ctx, 'OBSERVATORY', SAUCER_SPOT.x, SAUCER_SPOT.y - 30, 12, brass, { spacing: 1 });
  drawLabel(ctx, 'STAR TARGETS', 302, DROP_TARGET_ROW.y - 20, 12, brass, { spacing: 2 });
  drawLabel(ctx, 'DRAIN', 302, 984, 22, withAlpha(COLORS.red, 0.95), { spacing: 6 });
  drawLabel(ctx, 'OUT', 41, 826, 11, withAlpha(COLORS.red, 0.9));
  drawLabel(ctx, 'OUT', 563, 826, 11, withAlpha(COLORS.red, 0.9));
}

export function paintPlayfield(ctx) {
  ctx.save();
  traceTableOutline(ctx);
  paintFelt(ctx);
  ctx.clip();
  paintStars(ctx);
  paintOrreryEngraving(ctx);
  paintShooterLane(ctx);
  paintPlastics(ctx);
  paintSaucerHole(ctx);
  paintLabels(ctx);
  ctx.restore();
  paintRails(ctx);
}

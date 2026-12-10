// The orrery's own machinery, drawn each frame: the moon on its brass arm, showing its phase; the wormhole's
// turning mouth and the far mouth it empties from; and the stargate in the wall of the right outlane.

import { MOON_ORBIT, WORMHOLE_SPOTS, STARGATE_SPOT, SHOOTER_LANE } from '../table/layout.js';
import { PHASES_TO_FULL } from '../rules/moonPhases.js';
import { COLORS } from './palette.js';
import { withAlpha, drawGlow, drawLabel, blink, strokeBrass } from './brush.js';

const MOON_LIT = '#f4f1e4';
const MOON_DARK = '#252b45';
const WARP = '#b48cff';

/** A disc lit from the right: `lit` is the share of it in sunlight, from 0 (new moon) to 1 (full). */
function drawPhase(ctx, x, y, r, lit) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = MOON_DARK;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.fillStyle = MOON_LIT;
  ctx.fillRect(x, y - r, r, r * 2);
  // The terminator is half an ellipse: dark while the moon is a crescent, lit once it is gibbous.
  ctx.fillStyle = lit < 0.5 ? MOON_DARK : MOON_LIT;
  ctx.beginPath();
  ctx.ellipse(x, y, r * Math.abs(1 - 2 * lit), r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(40,46,80,0.28)';
  for (const [dx, dy, size] of [[-0.3, -0.25, 0.22], [0.35, 0.2, 0.17], [-0.05, 0.45, 0.13]]) {
    ctx.beginPath();
    ctx.arc(x + dx * r, y + dy * r, size * r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawMoon(ctx, game) {
  const moon = game.table.moon;
  const { cx, cy, orbit } = MOON_ORBIT;
  const moonlight = game.moon.moonlight > 0 && game.phase === 'play';
  // Its track round the mission dial, and the arm that carries it.
  ctx.setLineDash([3, 9]);
  ctx.strokeStyle = withAlpha(COLORS.brassLight, 0.5);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, orbit, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  const hub = 62 / orbit;
  ctx.beginPath();
  ctx.moveTo(cx + (moon.x - cx) * hub, cy + (moon.y - cy) * hub);
  ctx.lineTo(moon.x, moon.y);
  strokeBrass(ctx, 3);

  drawGlow(ctx, moon.x, moon.y, moonlight ? 62 : 40, MOON_LIT, moonlight ? 0.7 + 0.3 * Math.sin(game.time * 6) : 0.3 + moon.flash * 0.7);
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath();
  ctx.arc(moon.x + 4, moon.y + 6, moon.r + 1, 0, Math.PI * 2);
  ctx.fill();
  // A moon nobody has hit yet still shows a thin crescent, so it can be seen against the dark table.
  drawPhase(ctx, moon.x, moon.y, moon.r + moon.flash * 2, moonlight ? 1 : (game.moon.phase + 1) / (PHASES_TO_FULL + 1));
  ctx.strokeStyle = withAlpha(COLORS.steel, 0.9);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(moon.x, moon.y, moon.r + moon.flash * 2, 0, Math.PI * 2);
  ctx.stroke();
  if (moon.flash > 0) {
    ctx.strokeStyle = withAlpha(MOON_LIT, moon.flash);
    ctx.lineWidth = 1.5 + moon.flash * 2;
    ctx.beginPath();
    ctx.arc(moon.x, moon.y, moon.r + (1 - moon.flash) * 30, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/** A dark mouth with arms of light turning into it. */
function drawMouth(ctx, x, y, r, turn, glow) {
  drawGlow(ctx, x, y, r * 3, WARP, glow);
  const hole = ctx.createRadialGradient(x, y, 1, x, y, r);
  hole.addColorStop(0, '#000000');
  hole.addColorStop(0.7, '#12072e');
  hole.addColorStop(1, '#5a3aa8');
  ctx.fillStyle = hole;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = withAlpha('#e2d4ff', 0.75);
  ctx.lineWidth = r > 14 ? 2 : 1.4;
  for (let arm = 0; arm < 3; arm++) {
    ctx.beginPath();
    for (let t = 0; t <= 1.001; t += 0.125) {
      const angle = turn + (arm * Math.PI * 2) / 3 + t * 2.4;
      ctx.lineTo(x + Math.cos(angle) * (2 + t * (r - 3)), y + Math.sin(angle) * (2 + t * (r - 3)));
    }
    ctx.stroke();
  }
}

export function drawWormhole(ctx, game, lamps) {
  const hole = game.table.wormhole;
  const { x, y, exitX, exitY } = WORMHOLE_SPOTS;
  const lit = lamps.wormhole && blink(game.time, 0.5);
  drawMouth(ctx, x, y, 18, game.time * 2.6, 0.4 + (lit ? 0.25 : 0) + hole.flash * 0.5);
  ctx.beginPath();
  ctx.arc(x, y, 19, 0, Math.PI * 2);
  strokeBrass(ctx, 3.5);
  if (hole.ball) {
    // The swallowed ball shrinks to a point of light.
    ctx.fillStyle = withAlpha('#ffffff', 0.9);
    ctx.beginPath();
    ctx.arc(x, y, Math.max(0.5, 12 * (hole.transit / 0.75)), 0, Math.PI * 2);
    ctx.fill();
  }
  const label = { outline: 'rgba(3,4,14,0.8)', outlineWidth: 4 };
  // The name and, above it, what the next warp awards, both set clear of the ramp that passes beside the hole.
  drawLabel(ctx, 'WORMHOLE', x - 28, y - 30, 12, withAlpha(COLORS.brassLight, 0.95), { align: 'left', spacing: 1.5, ...label });
  if (lamps.wormhole) drawLabel(ctx, lamps.wormhole.why, x - 28, y - 46, 10, WARP, { align: 'left', outline: 'rgba(0,0,0,0.8)', outlineWidth: 3 });
  drawMouth(ctx, exitX, exitY, 11, -game.time * 2.6, 0.25 + hole.exitFlash * 0.75);
}

export function drawStargate(ctx, game) {
  const { lanes } = game.table;
  const [x, y] = STARGATE_SPOT;
  const wall = SHOOTER_LANE.left;
  const lit = lanes.gateLit;
  // A lit slot in the wall between the outlane and the shooter lane, with chevrons pointing through it.
  ctx.strokeStyle = lit ? COLORS.cyan : withAlpha(COLORS.cyan, 0.22);
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(wall, y - 17);
  ctx.lineTo(wall, y + 17);
  ctx.stroke();
  ctx.lineWidth = 2;
  for (const offset of [-8, 2]) {
    ctx.beginPath();
    ctx.moveTo(x + offset - 4, y - 7);
    ctx.lineTo(x + offset + 3, y);
    ctx.lineTo(x + offset - 4, y + 7);
    ctx.stroke();
  }
  ctx.lineCap = 'butt';
  if (lit) drawGlow(ctx, wall, y, 30, COLORS.cyan, blink(game.time, 0.6) ? 0.8 : 0.45);
  if (lanes.gateFlash > 0) drawGlow(ctx, wall, y, 90, COLORS.cyan, lanes.gateFlash);
}

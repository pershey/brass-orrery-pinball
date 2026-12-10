// The moving parts of the table as drawn each frame: planet bumpers, slingshot rubbers, drop targets, the
// spinner, the flippers and the plunger.

import { DROP_TARGET_ROW, SHOOTER_LANE } from '../table/layout.js';
import { flipperTip } from '../physics/flipper.js';
import { COLORS } from './palette.js';
import { withAlpha, drawGlow, drawLabel, blink } from './brush.js';

const PLANETS = [
  { core: '#ff9a7a', rim: '#a3182f', glow: COLORS.rose },     // Ember
  { core: '#a8fff0', rim: '#0b6f78', glow: COLORS.teal },     // Tide
  { core: '#fff6c2', rim: '#e07a00', glow: COLORS.amber },    // Sol
];

export function drawBumpers(ctx, game, lamps) {
  const missionLit = lamps.bumpers && blink(game.time, 0.4);
  for (const bumper of game.table.bumpers) {
    const planet = PLANETS[bumper.index];
    const { x, y, r, flash } = bumper;
    if (bumper.index === 2) {
      // Sol's corona turns slowly.
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(game.time * 0.4);
      ctx.strokeStyle = withAlpha(COLORS.amber, 0.55 + flash * 0.4);
      ctx.lineWidth = 3;
      for (let ray = 0; ray < 12; ray++) {
        ctx.rotate(Math.PI / 6);
        ctx.beginPath();
        ctx.moveTo(r + 4, 0);
        ctx.lineTo(r + 12 + (ray % 2) * 5 + flash * 6, 0);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.arc(x + 4, y + 6, r + 2, 0, Math.PI * 2);
    ctx.fill();
    // The brass skirt, then the planet cap, which swells when it kicks.
    ctx.fillStyle = COLORS.brassDark;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = COLORS.brassLight;
    ctx.lineWidth = 3;
    ctx.stroke();
    const capRadius = r - 7 + flash * 4;
    const cap = ctx.createRadialGradient(x - capRadius * 0.35, y - capRadius * 0.4, 2, x, y, capRadius);
    cap.addColorStop(0, '#ffffff');
    cap.addColorStop(0.3, planet.core);
    cap.addColorStop(1, planet.rim);
    ctx.fillStyle = cap;
    ctx.beginPath();
    ctx.arc(x, y, capRadius, 0, Math.PI * 2);
    ctx.fill();
    // Cloud bands across the cap.
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = withAlpha(planet.rim, 0.55);
    ctx.lineWidth = 3;
    for (const band of [-9, 2, 12]) {
      ctx.beginPath();
      ctx.ellipse(x, y + band, capRadius * 1.2, 7, -0.25, 0, Math.PI);
      ctx.stroke();
    }
    ctx.restore();
    if (flash > 0 || missionLit) drawGlow(ctx, x, y, r * 2.6, planet.glow, Math.max(flash, missionLit ? 0.7 : 0));
    drawLabel(ctx, bumper.name, x, y + r + 11, 10, withAlpha(COLORS.brassLight, 0.9), { spacing: 2 });
  }
}

export function drawSlingshots(ctx, game) {
  for (const sling of game.table.slings) {
    const bulge = sling.flash * 7;
    const midX = (sling.tip[0] + sling.top[0]) / 2 + (sling.side === 'left' ? bulge : -bulge);
    const midY = (sling.tip[1] + sling.top[1]) / 2 - bulge * 0.4;
    ctx.beginPath();
    ctx.moveTo(sling.top[0], sling.top[1]);
    ctx.lineTo(sling.corner[0], sling.corner[1]);
    ctx.lineTo(sling.tip[0], sling.tip[1]);
    ctx.quadraticCurveTo(midX, midY, sling.top[0], sling.top[1]);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#2a0f08';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.strokeStyle = sling.flash > 0 ? '#ffffff' : COLORS.rubber;
    ctx.lineWidth = 5;
    ctx.stroke();
    const cx = (sling.top[0] + sling.corner[0] + sling.tip[0]) / 3;
    const cy = (sling.top[1] + sling.corner[1] + sling.tip[1]) / 3;
    ctx.fillStyle = sling.flash > 0 ? COLORS.brassLight : withAlpha(COLORS.brassLight, 0.5);
    ctx.beginPath();
    for (let point = 0; point < 10; point++) {
      const radius = point % 2 === 0 ? 11 : 4.5;
      const angle = -Math.PI / 2 + (point * Math.PI) / 5;
      ctx.lineTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
    }
    ctx.fill();
    if (sling.flash > 0) drawGlow(ctx, cx, cy, 60, COLORS.rose, sling.flash);
  }
}

export function drawDropTargets(ctx, game) {
  const { y, width } = DROP_TARGET_ROW;
  for (const target of game.table.drops.targets) {
    if (target.down) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(target.x, y - 3, width, 6);
      continue;
    }
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(target.x + 3, y - 5, width, 16);
    const face = ctx.createLinearGradient(0, y - 8, 0, y + 8);
    face.addColorStop(0, '#fffbe8');
    face.addColorStop(1, '#e0b653');
    ctx.fillStyle = face;
    ctx.fillRect(target.x, y - 8, width, 16);
    ctx.strokeStyle = '#3a2408';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(target.x, y - 8, width, 16);
    drawLabel(ctx, target.letter, target.x + width / 2, y + 1, 13, '#7a1020');
  }
}

export function drawSpinner(ctx, game) {
  const spinner = game.table.spinner;
  const cx = (spinner.x0 + spinner.x1) / 2;
  const facing = Math.cos(spinner.angle);
  const height = 3 + Math.abs(facing) * 15;
  ctx.fillStyle = '#10131c';
  ctx.fillRect(spinner.x0 - 2, spinner.y - 1.5, spinner.x1 - spinner.x0 + 4, 3);
  ctx.fillStyle = facing >= 0 ? COLORS.brassLight : COLORS.rose;
  ctx.fillRect(spinner.x0 + 5, spinner.y - height / 2, spinner.x1 - spinner.x0 - 10, height);
  ctx.strokeStyle = '#2a1a06';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(spinner.x0 + 5, spinner.y - height / 2, spinner.x1 - spinner.x0 - 10, height);
  if (spinner.spin !== 0) drawGlow(ctx, cx, spinner.y, 34, COLORS.amber, Math.min(1, Math.abs(spinner.spin) / 40));
}

export function drawFlippers(ctx, game) {
  for (const flipper of game.table.flippers) {
    const tip = flipperTip(flipper);
    const angle = flipper.angle;
    const nx = -Math.sin(angle);
    const ny = Math.cos(angle);
    const trace = (grow) => {
      const base = flipper.baseRadius + grow;
      const end = flipper.tipRadius + grow;
      ctx.beginPath();
      ctx.arc(flipper.pivotX, flipper.pivotY, base, angle + Math.PI / 2, angle - Math.PI / 2);
      ctx.lineTo(tip.x - nx * end, tip.y - ny * end);
      ctx.arc(tip.x, tip.y, end, angle - Math.PI / 2, angle + Math.PI / 2);
      ctx.closePath();
    };
    ctx.save();
    ctx.translate(4, 6);
    trace(1);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fill();
    ctx.restore();
    trace(2.5);
    ctx.fillStyle = COLORS.rubber;
    ctx.fill();
    trace(-1.5);
    const body = ctx.createLinearGradient(flipper.pivotX, flipper.pivotY - 12, flipper.pivotX, flipper.pivotY + 30);
    body.addColorStop(0, '#ffffff');
    body.addColorStop(1, '#d8d2c0');
    ctx.fillStyle = body;
    ctx.fill();
    ctx.fillStyle = COLORS.brass;
    ctx.beginPath();
    ctx.arc(flipper.pivotX, flipper.pivotY, 4.5, 0, Math.PI * 2);
    ctx.fill();
    if (Math.abs(flipper.spin) > 1 && flipper.pressed) drawGlow(ctx, tip.x, tip.y, 36, COLORS.amber, 0.5);
  }
}

export function drawPlunger(ctx, game) {
  const plunger = game.table.plunger;
  const top = SHOOTER_LANE.seatY + plunger.charge * 30 - plunger.kick * 6;
  // The spring, squeezed as the plunger is pulled.
  ctx.strokeStyle = COLORS.steel;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  const coils = 7;
  for (let coil = 0; coil <= coils; coil++) {
    const y = top + 8 + ((996 - top - 8) * coil) / coils;
    ctx.lineTo(SHOOTER_LANE.x + (coil % 2 === 0 ? -9 : 9), y);
  }
  ctx.stroke();
  ctx.fillStyle = COLORS.brass;
  ctx.fillRect(SHOOTER_LANE.x - 13, top, 26, 8);
  ctx.strokeStyle = '#2a1a06';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(SHOOTER_LANE.x - 13, top, 26, 8);
  if (plunger.charge > 0) {
    // Launch power, drawn beside the lane, with the skill-shot window marked.
    const meterX = 626;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(meterX, 700, 9, 240);
    ctx.fillStyle = plunger.charge > 0.36 && plunger.charge < 0.5 ? COLORS.pink : COLORS.amber;
    ctx.fillRect(meterX, 940 - 240 * plunger.charge, 9, 240 * plunger.charge);
    ctx.strokeStyle = COLORS.pink;
    ctx.lineWidth = 2;
    ctx.strokeRect(meterX - 1, 940 - 240 * 0.5, 11, 240 * 0.14);
  }
}

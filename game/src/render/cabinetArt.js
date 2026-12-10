// The cabinet around the table: walnut, two brass-framed panels and the title plate. Painted once.

import { SCREEN, TABLE_X, LEFT_PANEL, RIGHT_PANEL } from './view.js';
import { COLORS, FONTS } from './palette.js';
import { drawLabel, withAlpha, roundedRect } from './brush.js';

function paintWood(ctx) {
  const wood = ctx.createLinearGradient(0, 0, SCREEN.width, SCREEN.height);
  wood.addColorStop(0, '#2a180c');
  wood.addColorStop(0.5, COLORS.walnut);
  wood.addColorStop(1, '#120a05');
  ctx.fillStyle = wood;
  ctx.fillRect(0, 0, SCREEN.width, SCREEN.height);
  // Grain: long faint streaks.
  ctx.strokeStyle = 'rgba(255,200,140,0.035)';
  ctx.lineWidth = 2;
  for (let y = 6; y < SCREEN.height; y += 9) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(400, y + 10 * Math.sin(y), 1100, y - 12 * Math.cos(y * 0.7), SCREEN.width, y + 4);
    ctx.stroke();
  }
}

function paintPanelFrame(ctx, x, width) {
  roundedRect(ctx, x + 14, 14, width - 28, SCREEN.height - 28, 18);
  const glass = ctx.createLinearGradient(x, 0, x + width, SCREEN.height);
  glass.addColorStop(0, '#141018');
  glass.addColorStop(1, '#07060a');
  ctx.fillStyle = glass;
  ctx.fill();
  ctx.strokeStyle = COLORS.brassDark;
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.strokeStyle = COLORS.brass;
  ctx.lineWidth = 3;
  ctx.stroke();
  roundedRect(ctx, x + 24, 24, width - 48, SCREEN.height - 48, 12);
  ctx.strokeStyle = withAlpha(COLORS.brass, 0.35);
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

/** A little orrery: rings and planets, behind the title. */
function paintEmblem(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = withAlpha(COLORS.brass, 0.5);
  ctx.lineWidth = 2;
  for (const [radius, tilt] of [[150, 0.32], [108, 0.28], [66, 0.24]]) {
    ctx.beginPath();
    ctx.ellipse(0, 0, radius, radius * tilt, -0.12, 0, Math.PI * 2);
    ctx.stroke();
  }
  const planets = [[-146, -8, 9, COLORS.teal], [96, 22, 7, COLORS.rose], [50, -19, 5, COLORS.cyan], [-70, 17, 6, COLORS.amber]];
  for (const [px, py, radius, color] of planets) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function paintTitle(ctx) {
  const centre = LEFT_PANEL.x + LEFT_PANEL.width / 2;
  paintEmblem(ctx, centre, 118);
  const gold = ctx.createLinearGradient(0, 50, 0, 170);
  gold.addColorStop(0, COLORS.brassLight);
  gold.addColorStop(0.55, COLORS.brass);
  gold.addColorStop(1, '#a8741f');
  drawLabel(ctx, 'BRASS', centre, 84, 64, gold, { font: FONTS.title, spacing: 8, outline: '#1a0f04', outlineWidth: 8 });
  drawLabel(ctx, 'ORRERY', centre, 146, 64, gold, { font: FONTS.title, spacing: 8, outline: '#1a0f04', outlineWidth: 8 });
  drawLabel(ctx, 'A PINBALL TABLE OF THE HEAVENS', centre, 196, 17, COLORS.dim, { spacing: 3 });
}

function paintHeading(ctx, text, x, y, width) {
  drawLabel(ctx, text, x, y, 22, COLORS.brass, { align: 'left', spacing: 4 });
  ctx.strokeStyle = withAlpha(COLORS.brass, 0.45);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + 17);
  ctx.lineTo(x + width, y + 17);
  ctx.stroke();
}

function paintControls(ctx) {
  const x = LEFT_PANEL.x + 40;
  paintHeading(ctx, 'CONTROLS', x, 770, 400);
  const rows = [
    ['Z  or  ←  or left mouse', 'LEFT FLIPPER'],
    ['/  or  →  or right mouse', 'RIGHT FLIPPER'],
    ['SPACE  hold and release', 'PLUNGER'],
    ['X  nudge      P  pause      M  mute', ''],
  ];
  rows.forEach(([keys, action], row) => {
    const y = 808 + row * 27;
    drawLabel(ctx, keys, x, y, 18, COLORS.ink, { align: 'left', weight: 'normal' });
    drawLabel(ctx, action, x + 400, y, 17, COLORS.amber, { align: 'right' });
  });
  drawLabel(ctx, '2 flippers · 3 pop bumpers · 2 ramps · 2 orbits', x, 922, 15, COLORS.dim, { align: 'left', weight: 'normal' });
  drawLabel(ctx, '4 drop targets · spinner · saucer locks · kickback', x, 942, 15, COLORS.dim, { align: 'left', weight: 'normal' });
  drawLabel(ctx, '3-ball multiball · 4 missions · combos · skill shot', x, 962, 15, COLORS.dim, { align: 'left', weight: 'normal' });
}

export function paintCabinet(ctx) {
  paintWood(ctx);
  paintPanelFrame(ctx, LEFT_PANEL.x, LEFT_PANEL.width);
  paintPanelFrame(ctx, RIGHT_PANEL.x, RIGHT_PANEL.width);
  // The well the table sits in, with engraved rings showing in the corners above the arch.
  ctx.fillStyle = '#0a0606';
  ctx.fillRect(TABLE_X + 8, 0, 624, SCREEN.height);
  ctx.save();
  ctx.beginPath();
  ctx.rect(TABLE_X + 8, 0, 624, 320);
  ctx.clip();
  ctx.strokeStyle = withAlpha(COLORS.brass, 0.35);
  ctx.lineWidth = 2;
  for (const radius of [316, 332, 348, 380, 412]) {
    ctx.beginPath();
    ctx.arc(TABLE_X + 320, 300, radius, Math.PI, 2 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();
  paintTitle(ctx);
  paintControls(ctx);
  paintHeading(ctx, 'MISSIONS', RIGHT_PANEL.x + 40, 58, 400);
  paintHeading(ctx, 'MULTIBALL', RIGHT_PANEL.x + 40, 418, 400);
  paintHeading(ctx, 'SHOOT NEXT', RIGHT_PANEL.x + 40, 528, 400);
  paintHeading(ctx, 'HIGH SCORES', RIGHT_PANEL.x + 40, 772, 400);
}

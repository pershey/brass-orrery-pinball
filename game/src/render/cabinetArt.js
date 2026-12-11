// Everything around the table that never changes: the night sky the table floats in, the glass cards of the
// two panels with their headings, the title and the key guide. Painted once.

import { SCREEN, LEFT_PANEL, CARDS } from './view.js';
import { COLORS, FONTS, PLANETS } from './palette.js';
import { drawLabel, withAlpha, roundedRect, paintSky, drawPlanet, drawGlassPlate, drawGlow } from './brush.js';

const CLOUDS = [
  [210, 150, 520, COLORS.violet, 0.5], [1400, 230, 560, COLORS.ocean, 0.42], [1330, 860, 480, COLORS.magenta, 0.34],
  [320, 760, 460, COLORS.indigo, 0.5], [800, 480, 620, COLORS.night, 0.8],
];

function paintSpace(ctx) {
  ctx.fillStyle = COLORS.space;
  ctx.fillRect(0, 0, SCREEN.width, SCREEN.height);
  paintSky(ctx, SCREEN.width, SCREEN.height, CLOUDS, 900, 2718);
  // A ringed giant rises in the lower left corner, and a moon hangs at the upper right.
  ctx.strokeStyle = withAlpha(COLORS.brassLight, 0.22);
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.ellipse(40, 1010, 440, 78, -0.38, Math.PI * 0.9, Math.PI * 2.1);
  ctx.stroke();
  drawPlanet(ctx, 40, 1010, 250, { core: '#d9b48a', rim: '#4a2358' });
  drawPlanet(ctx, 1560, 46, 34, { core: '#dfe6f0', rim: '#3a4a6a' });
}

function paintCards(ctx) {
  for (const side of [CARDS.left, CARDS.right]) {
    for (const card of Object.values(side)) {
      if (Array.isArray(card)) drawGlassPlate(ctx, side.x, card[0], side.width, card[1]);
    }
  }
}

/** The orrery behind the title: a sun, tilted brass rings and a planet on each. */
function paintEmblem(ctx, x, y) {
  drawGlow(ctx, x, y, 150, COLORS.amber, 0.5);
  ctx.lineWidth = 2;
  [[176, 0.3], [128, 0.27], [80, 0.24]].forEach(([radius, tilt], ring) => {
    ctx.strokeStyle = withAlpha(COLORS.brass, 0.75 - ring * 0.12);
    ctx.beginPath();
    ctx.ellipse(x, y, radius, radius * tilt, -0.12, 0, Math.PI * 2);
    ctx.stroke();
  });
  [[-172, -6, 11], [112, 26, 9], [-84, 18, 7]].forEach(([px, py, radius], index) => drawPlanet(ctx, x + px, y + py, radius, PLANETS[index]));
}

function paintTitle(ctx) {
  const centre = LEFT_PANEL.x + LEFT_PANEL.width / 2;
  paintEmblem(ctx, centre, 104);
  const gold = ctx.createLinearGradient(0, 40, 0, 160);
  gold.addColorStop(0, '#fff6cf');
  gold.addColorStop(0.5, COLORS.brass);
  gold.addColorStop(1, '#9a6a1c');
  for (const [word, y] of [['BRASS', 76], ['ORRERY', 134]]) {
    drawLabel(ctx, word, centre + 5, y, 58, gold, { font: FONTS.title, spacing: 10, outline: 'rgba(8,5,20,0.9)', outlineWidth: 9 });
  }
  drawLabel(ctx, 'A PINBALL TABLE OF THE HEAVENS', centre + 2, 182, 15, withAlpha(COLORS.brassLight, 0.8), { spacing: 4, weight: 'normal' });
}

/** A card's heading: a four-pointed star, the words, and a hairline that fades away to the right. */
function paintHeading(ctx, text, card, side) {
  const x = side.x + 22;
  const y = card[0] + 28;
  ctx.fillStyle = COLORS.brassLight;
  ctx.beginPath();
  for (let point = 0; point < 8; point++) {
    const reach = point % 2 === 0 ? 8 : 2.4;
    ctx.lineTo(x + 7 + Math.cos((point * Math.PI) / 4) * reach, y + Math.sin((point * Math.PI) / 4) * reach);
  }
  ctx.fill();
  ctx.save();
  ctx.font = `bold 18px ${FONTS.label}`;
  ctx.letterSpacing = '5px';
  const width = ctx.measureText(text).width;
  ctx.restore();
  drawLabel(ctx, text, x + 24, y + 1, 18, COLORS.brass, { align: 'left', spacing: 5 });
  const line = ctx.createLinearGradient(x + 36 + width, 0, side.x + side.width - 22, 0);
  line.addColorStop(0, withAlpha(COLORS.brass, 0.7));
  line.addColorStop(1, withAlpha(COLORS.brass, 0));
  ctx.fillStyle = line;
  ctx.fillRect(x + 36 + width, y - 0.75, side.x + side.width - 58 - x - width, 1.5);
}

/** A key cap with its legend; returns the x just past it. */
function paintKey(ctx, legend, x, y) {
  const width = Math.max(30, 16 + legend.length * 11);
  roundedRect(ctx, x, y - 12, width, 24, 6);
  const cap = ctx.createLinearGradient(0, y - 12, 0, y + 12);
  cap.addColorStop(0, '#3a4580');
  cap.addColorStop(1, '#141a3c');
  ctx.fillStyle = cap;
  ctx.fill();
  ctx.strokeStyle = withAlpha(COLORS.brassLight, 0.65);
  ctx.lineWidth = 1.2;
  ctx.stroke();
  drawLabel(ctx, legend, x + width / 2, y + 1, 15, COLORS.ink);
  return x + width + 8;
}

function paintControls(ctx) {
  const side = CARDS.left;
  const x = side.x + 22;
  const top = side.controls[0];
  paintHeading(ctx, 'CONTROLS', side.controls, side);
  const rows = [
    [['Z', '←'], 'LEFT FLIPPER'],
    [['/', '→'], 'RIGHT FLIPPER'],
    [['SPACE'], 'PLUNGER · HOLD, RELEASE'],
    [['X', '.', '↑'], 'NUDGE · FROM LEFT, RIGHT, BELOW'],
    [['P'], 'PAUSE', ['M'], 'MUTE', ['B'], 'MUSIC', ['F'], 'FULL'],
    [['V'], 'CLOSE VIEW · THE CAMERA FOLLOWS THE BALL'],
  ];
  rows.forEach((row, index) => {
    const y = top + 62 + index * 27;
    let at = x;
    for (let part = 0; part < row.length; part += 2) {
      for (const legend of row[part]) at = paintKey(ctx, legend, at, y);
      drawLabel(ctx, row[part + 1], at + 2, y + 1, row.length > 2 ? 13 : 15, row.length > 2 ? COLORS.ink : COLORS.amber, { align: 'left', spacing: 1 });
      at += 60;
    }
  });
  for (const [button, row] of [['left', 0], ['right', 1]]) {
    drawLabel(ctx, `or ${button} mouse button`, side.x + side.width - 22, top + 63 + row * 27, 13, COLORS.dim, { align: 'right', weight: 'normal' });
  }
  const facts = ['2 flippers · 3 pop bumpers · 2 ramps · 2 orbits · spinner · moon', 'wormhole · 4 drop targets · 3-ball multiball · 4 missions · combos'];
  facts.forEach((fact, index) => drawLabel(ctx, fact, x, top + 219 + index * 14.5, 12, COLORS.dim, { align: 'left', weight: 'normal', spacing: 0.3 }));
}

export function paintCabinet(ctx) {
  paintSpace(ctx);
  paintCards(ctx);
  paintTitle(ctx);
  paintControls(ctx);
  const right = CARDS.right;
  paintHeading(ctx, 'MISSIONS', right.missions, right);
  paintHeading(ctx, 'MULTIBALL', right.multiball, right);
  paintHeading(ctx, 'SHOOT NEXT', right.shots, right);
  paintHeading(ctx, 'HIGH SCORES', right.scores, right);
}

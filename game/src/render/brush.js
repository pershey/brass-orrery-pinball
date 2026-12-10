// Drawing helpers shared by every part of the renderer: paths, glows, text, brass rails, and the three things
// the whole picture is made of: the night sky, planets and plates of smoked glass.

import { createRng } from '../core/rng.js';
import { COLORS, FONTS } from './palette.js';

const TAU = Math.PI * 2;

/** '#rrggbb' with an alpha, as an rgba() colour. */
export function withAlpha(hex, alpha) {
  const value = parseInt(hex.slice(1), 16);
  return `rgba(${(value >> 16) & 255},${(value >> 8) & 255},${value & 255},${alpha})`;
}

export function tracePoints(ctx, points, closed = false) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  if (closed) ctx.closePath();
}

/** A soft additive glow, used for every lit lamp. */
export function drawGlow(ctx, x, y, radius, color, strength = 1) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, withAlpha(color, 0.85 * strength));
  gradient.addColorStop(0.4, withAlpha(color, 0.3 * strength));
  gradient.addColorStop(1, withAlpha(color, 0));
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawLabel(ctx, text, x, y, size, color, options = {}) {
  ctx.save();
  ctx.translate(x, y);
  if (options.rotate) ctx.rotate(options.rotate);
  ctx.font = `${options.weight ?? 'bold'} ${size}px ${options.font ?? FONTS.label}`;
  ctx.textAlign = options.align ?? 'center';
  ctx.textBaseline = options.baseline ?? 'middle';
  if (options.spacing) ctx.letterSpacing = `${options.spacing}px`;
  if (options.outline) {
    ctx.lineWidth = options.outlineWidth ?? 4;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = options.outline;
    ctx.strokeText(text, 0, 0);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

/** Strokes the current path as a brass rail: its shadow on the table, a dark bed, the metal, and a highlight. */
export function strokeBrass(ctx, width = 6) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 7;
  ctx.shadowOffsetX = 3;
  ctx.shadowOffsetY = 5;
  ctx.strokeStyle = '#1c1206';
  ctx.lineWidth = width + 3;
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = COLORS.brass;
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.strokeStyle = COLORS.brassLight;
  ctx.lineWidth = Math.max(1, width * 0.28);
  ctx.stroke();
}

export function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
}

/**
 * Deep space: glowing clouds ([x, y, radius, colour, strength] each), a field of stars, and a few bright stars
 * with flares. Seeded, so the sky is the same every time.
 */
export function paintSky(ctx, width, height, clouds, starCount, seed) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const [x, y, radius, color, strength] of clouds) {
    const cloud = ctx.createRadialGradient(x, y, 0, x, y, radius);
    cloud.addColorStop(0, withAlpha(color, strength));
    cloud.addColorStop(0.5, withAlpha(color, strength * 0.35));
    cloud.addColorStop(1, withAlpha(color, 0));
    ctx.fillStyle = cloud;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  const rng = createRng(seed);
  for (let i = 0; i < starCount; i++) {
    const x = rng.range(0, width);
    const y = rng.range(0, height);
    const bright = rng.chance(0.035);
    const size = bright ? rng.range(1.5, 2.4) : rng.range(0.4, 1.4);
    const color = rng.chance(0.25) ? COLORS.brassLight : '#cfe0ff';
    ctx.fillStyle = withAlpha(color, bright ? 1 : rng.range(0.25, 0.85));
    ctx.beginPath();
    ctx.arc(x, y, size, 0, TAU);
    ctx.fill();
    if (!bright) continue;
    drawGlow(ctx, x, y, size * 7, color, 0.5);
    ctx.strokeStyle = withAlpha(color, 0.55);
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x - size * 6, y);
    ctx.lineTo(x + size * 6, y);
    ctx.moveTo(x, y - size * 6);
    ctx.lineTo(x, y + size * 6);
    ctx.stroke();
  }
  ctx.restore();
}

/** A planet: a sphere lit from the upper left, with cloud bands and a night side. `lit` below 1 dims it. */
export function drawPlanet(ctx, x, y, radius, planet, lit = 1) {
  const day = ctx.createRadialGradient(x - radius * 0.4, y - radius * 0.45, radius * 0.05, x, y, radius);
  day.addColorStop(0, '#ffffff');
  day.addColorStop(0.3, planet.core);
  day.addColorStop(1, planet.rim);
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  ctx.fillStyle = day;
  ctx.fill();
  ctx.clip();
  ctx.strokeStyle = withAlpha(planet.rim, 0.5);
  ctx.lineWidth = radius * 0.13;
  for (const band of [-0.4, 0.05, 0.5]) {
    ctx.beginPath();
    ctx.ellipse(x, y + band * radius, radius * 1.2, radius * 0.3, -0.25, 0, Math.PI);
    ctx.stroke();
  }
  const night = ctx.createRadialGradient(x - radius * 0.5, y - radius * 0.5, radius * 0.7, x - radius * 0.3, y - radius * 0.3, radius * 1.7);
  night.addColorStop(0, 'rgba(2,3,14,0)');
  night.addColorStop(1, `rgba(2,3,14,${0.8 + 0.2 * (1 - lit)})`);
  ctx.fillStyle = night;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.fillStyle = `rgba(2,3,14,${0.72 * (1 - lit)})`;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

/** A plate of smoked glass with a brass edge and bright corner brackets. Every panel and overlay sits on one. */
export function drawGlassPlate(ctx, x, y, width, height, tint = 0.62) {
  roundedRect(ctx, x, y, width, height, 14);
  const glass = ctx.createLinearGradient(0, y, 0, y + height);
  glass.addColorStop(0, `rgba(26,34,84,${tint})`);
  glass.addColorStop(1, `rgba(5,7,22,${tint + 0.16})`);
  ctx.fillStyle = glass;
  ctx.fill();
  ctx.strokeStyle = withAlpha(COLORS.brass, 0.45);
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.save();
  ctx.clip();
  const sheen = ctx.createLinearGradient(0, y, 0, y + 54);
  sheen.addColorStop(0, 'rgba(150,185,255,0.17)');
  sheen.addColorStop(1, 'rgba(150,185,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(x, y, width, 54);
  ctx.restore();
  ctx.strokeStyle = COLORS.brassLight;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  for (const [cornerX, cornerY, sx, sy] of [[x, y, 1, 1], [x + width, y, -1, 1], [x, y + height, 1, -1], [x + width, y + height, -1, -1]]) {
    ctx.beginPath();
    ctx.moveTo(cornerX + sx * 24, cornerY);
    ctx.arcTo(cornerX, cornerY, cornerX, cornerY + sy * 24, 14);
    ctx.lineTo(cornerX, cornerY + sy * 24);
    ctx.stroke();
  }
}

/** True for half of every `period` seconds: the blink of a flashing lamp. */
export function blink(time, period = 0.4) {
  return time % period < period / 2;
}

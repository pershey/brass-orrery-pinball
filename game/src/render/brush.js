// Small drawing helpers shared by every part of the renderer: paths, glows, text and brass rails.

import { COLORS, FONTS } from './palette.js';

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

/** Strokes the current path as a brass rail: a dark bed, the metal, and a highlight along it. */
export function strokeBrass(ctx, width = 6) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#1c1206';
  ctx.lineWidth = width + 3;
  ctx.stroke();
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

/** True for half of every `period` seconds: the blink of a flashing lamp. */
export function blink(time, period = 0.4) {
  return time % period < period / 2;
}

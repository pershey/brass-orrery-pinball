// The score's seven-segment digits, drawn as glowing bars with the unlit segments faintly visible behind them.

import { withAlpha } from './brush.js';

const SEGMENTS_OF = {
  0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg',
};

function traceSegment(ctx, segment, width, height, thick) {
  const half = height / 2;
  const inset = thick * 0.6;
  const bar = (x, y, w, h) => ctx.roundRect(x, y, w, h, thick / 2.4);
  if (segment === 'a') bar(inset, 0, width - inset * 2, thick);
  if (segment === 'g') bar(inset, half - thick / 2, width - inset * 2, thick);
  if (segment === 'd') bar(inset, height - thick, width - inset * 2, thick);
  if (segment === 'f') bar(0, inset, thick, half - inset * 1.3);
  if (segment === 'b') bar(width - thick, inset, thick, half - inset * 1.3);
  if (segment === 'e') bar(0, half + inset * 0.3, thick, half - inset * 1.3);
  if (segment === 'c') bar(width - thick, half + inset * 0.3, thick, half - inset * 1.3);
}

/** Draws digits and commas right-aligned at `rightX`; returns the x where the text starts. */
export function drawSevenSegment(ctx, text, rightX, y, height, color) {
  const width = height * 0.52;
  const thick = height * 0.13;
  const gap = height * 0.17;
  let x = rightX;
  ctx.save();
  for (let i = text.length - 1; i >= 0; i--) {
    const char = text[i];
    if (char === ',') {
      x -= thick + gap * 0.55;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(x, y + height - thick, thick, thick * 1.9, thick / 3);
      ctx.fill();
      continue;
    }
    x -= width + (i === text.length - 1 ? 0 : gap);
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = withAlpha(color, 0.09);
    ctx.beginPath();
    for (const segment of 'abcdefg') traceSegment(ctx, segment, width, height, thick);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = height * 0.22;
    ctx.beginPath();
    for (const segment of SEGMENTS_OF[char] ?? '') traceSegment(ctx, segment, width, height, thick);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  return x;
}

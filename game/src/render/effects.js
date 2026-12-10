// Effects over the table: the point values that float up from the switch that earned them, and the line the
// logbook writes across the table when a goal is reached.

import { LOG_LIFE } from '../rules/logbook.js';
import { COLORS, FONTS } from './palette.js';
import { drawLabel, withAlpha } from './brush.js';

const POPUP_LIFE = 1.1;
const LOG_Y = 536;          // between the star targets and the mission dial
const LOG_LINE_HEIGHT = 30;

/** Breaks a line of words in two near its middle when it is too long for the table. */
export function splitLine(text, longest = 20) {
  if (text.length <= longest) return [text];
  let cut = -1;
  for (let at = text.indexOf(' '); at >= 0; at = text.indexOf(' ', at + 1)) {
    if (cut < 0 || Math.abs(at - text.length / 2) < Math.abs(cut - text.length / 2)) cut = at;
  }
  return cut < 0 ? [text] : [text.slice(0, cut), text.slice(cut + 1)];
}

/** The logbook's line: it fades in between two brass rules, holds, and fades away rising a little. */
export function drawLogEntry(ctx, entry) {
  if (!entry) return;
  const fadeIn = Math.min(1, entry.age / 0.45);
  const fadeOut = Math.min(1, (LOG_LIFE - entry.age) / 1.1);
  const alpha = Math.max(0, Math.min(fadeIn, fadeOut));
  const lines = splitLine(entry.text);
  const height = lines.length * LOG_LINE_HEIGHT;
  const y = LOG_Y - (1 - fadeOut) * 14;
  ctx.save();
  // A soft band of night behind the words, so they read over lamps and brass alike.
  const band = ctx.createLinearGradient(302 - 250, 0, 302 + 250, 0);
  band.addColorStop(0, 'rgba(4,5,18,0)');
  band.addColorStop(0.25, `rgba(4,5,18,${0.62 * alpha})`);
  band.addColorStop(0.75, `rgba(4,5,18,${0.62 * alpha})`);
  band.addColorStop(1, 'rgba(4,5,18,0)');
  ctx.fillStyle = band;
  ctx.fillRect(302 - 250, y - height / 2 - 12, 500, height + 24);
  const reach = 150 * (1 - (1 - fadeIn) ** 3);
  ctx.strokeStyle = withAlpha(COLORS.brassLight, 0.75 * alpha);
  ctx.lineWidth = 1.5;
  for (const side of [-1, 1]) {
    const ruleY = y + side * (height / 2 + 10);
    ctx.beginPath();
    ctx.moveTo(302 - reach, ruleY);
    ctx.lineTo(302 + reach, ruleY);
    ctx.stroke();
  }
  lines.forEach((line, row) => {
    const lineY = y + (row - (lines.length - 1) / 2) * LOG_LINE_HEIGHT;
    drawLabel(ctx, line, 302, lineY, 23, withAlpha('#fff4d6', alpha), {
      font: FONTS.title,
      spacing: 3,
      outline: `rgba(3,4,14,${0.9 * alpha})`,
      outlineWidth: 5,
    });
  });
  ctx.restore();
}

export function drawScorePopups(ctx, board) {
  for (const popup of board.popups) {
    const life = Math.min(1, popup.age / POPUP_LIFE);
    const alpha = life < 0.7 ? 1 : 1 - (life - 0.7) / 0.3;
    const size = popup.big ? 21 : 15;
    const x = Math.min(560, Math.max(80, popup.x));
    drawLabel(ctx, popup.text, x, popup.y - 16 - life * 34, size, withAlpha(popup.big ? COLORS.brassLight : '#ffffff', alpha), {
      outline: `rgba(0,0,0,${0.85 * alpha})`,
      outlineWidth: popup.big ? 5 : 4,
    });
  }
}

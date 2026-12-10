// Effects over the table: the point values that float up from the switch that earned them.

import { COLORS } from './palette.js';
import { drawLabel, withAlpha } from './brush.js';

const POPUP_LIFE = 1.1;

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

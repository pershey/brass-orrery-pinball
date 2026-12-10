// The screen: a 1600 x 1000 stage (16:10) fitted into the window. The table stands in the middle of it,
// the score display to its left and the mission board to its right.

export const SCREEN = { width: 1600, height: 1000 };
export const TABLE_X = 480;          // where the table's left edge sits on the stage
export const LEFT_PANEL = { x: 0, width: 480 };
export const RIGHT_PANEL = { x: 1120, width: 480 };
/** The glass cards of the two panels: the [top, height] of each. The cabinet paints them, the panels fill them. */
export const CARDS = {
  left: { x: 24, width: 432, score: [208, 132], counters: [352, 76], callout: [440, 150], status: [602, 118], controls: [732, 244] },
  right: { x: 1144, width: 432, missions: [24, 384], multiball: [420, 96], shots: [528, 236], scores: [776, 200] },
};

/** Sizes the canvas to its element at the device's pixel ratio and returns the stage's scale and offset. */
export function fitCanvas(canvas) {
  const ratio = globalThis.devicePixelRatio || 1;
  const width = Math.max(320, Math.round(canvas.clientWidth * ratio));
  const height = Math.max(200, Math.round(canvas.clientHeight * ratio));
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  const scale = Math.min(width / SCREEN.width, height / SCREEN.height);
  return {
    scale,
    width,
    height,
    offsetX: (width - SCREEN.width * scale) / 2,
    offsetY: (height - SCREEN.height * scale) / 2,
  };
}

/** Paints something that never changes once, into its own canvas, so each frame only copies it. */
export function paintLayer(width, height, scale, paint) {
  const layer = document.createElement('canvas');
  layer.width = Math.ceil(width * scale);
  layer.height = Math.ceil(height * scale);
  const ctx = layer.getContext('2d');
  ctx.scale(scale, scale);
  paint(ctx);
  return layer;
}

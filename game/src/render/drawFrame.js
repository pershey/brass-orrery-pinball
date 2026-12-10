// Draws one frame: the cabinet, the playfield and its lamps, the mechanisms and the moon, the balls (those on the table
// under the ramps, those riding a ramp above them), the score popups, the two panels and any overlay.

import { TABLE } from '../table/layout.js';
import { describeLitShots } from '../rules/shotLights.js';
import { SCREEN, TABLE_X, fitCanvas, paintLayer } from './view.js';
import { paintCabinet } from './cabinetArt.js';
import { paintPlayfield } from './playfieldArt.js';
import { paintRamps, drawRampLights } from './rampArt.js';
import { drawInserts } from './inserts.js';
import { drawBumpers, drawSlingshots, drawDropTargets, drawSpinner, drawFlippers, drawPlunger } from './mechanisms.js';
import { drawMoon, drawWormhole, drawStargate } from './orreryArt.js';
import { drawBall } from './ballArt.js';
import { drawScorePopups, drawLogEntry } from './effects.js';
import { drawDisplayPanel } from './displayPanel.js';
import { drawMissionPanel } from './missionPanel.js';
import { drawOverlays } from './overlays.js';

export function createRenderer(canvas) {
  return { canvas, ctx: canvas.getContext('2d'), layers: null, layerScale: 0 };
}

/** The static layers are repainted only when the window's scale changes. */
function layersFor(renderer, game, scale) {
  if (renderer.layers && renderer.layerScale === scale) return renderer.layers;
  renderer.layerScale = scale;
  renderer.layers = {
    cabinet: paintLayer(SCREEN.width, SCREEN.height, scale, paintCabinet),
    playfield: paintLayer(TABLE.width, TABLE.height, scale, paintPlayfield),
    ramps: paintLayer(TABLE.width, TABLE.height, scale, (ctx) => paintRamps(ctx, game.table.ramps)),
  };
  return renderer.layers;
}

export function drawFrame(renderer, game, paused = false) {
  const { canvas, ctx } = renderer;
  const view = fitCanvas(canvas);
  const layers = layersFor(renderer, game, view.scale);
  const { lamps, list } = describeLitShots(game);
  const shake = game.tilt.shake * 5;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, view.width, view.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.offsetX, view.offsetY);
  ctx.drawImage(layers.cabinet, 0, 0, SCREEN.width, SCREEN.height);

  ctx.save();
  ctx.translate(TABLE_X + Math.sin(game.time * 90) * shake, Math.cos(game.time * 70) * shake * 0.5);
  ctx.drawImage(layers.playfield, 0, 0, TABLE.width, TABLE.height);
  drawInserts(ctx, game, lamps);
  drawWormhole(ctx, game, lamps);
  drawStargate(ctx, game);
  drawDropTargets(ctx, game);
  drawSpinner(ctx, game);
  drawSlingshots(ctx, game);
  drawBumpers(ctx, game, lamps);
  drawPlunger(ctx, game);
  drawMoon(ctx, game);
  for (const ball of game.table.balls) if (!ball.rail && ball.heldBy !== game.table.wormhole) drawBall(ctx, ball);
  drawFlippers(ctx, game);
  ctx.drawImage(layers.ramps, 0, 0, TABLE.width, TABLE.height);
  drawRampLights(ctx, game, lamps);
  for (const ball of game.table.balls) if (ball.rail) drawBall(ctx, ball, 1);
  drawScorePopups(ctx, game.board);
  if (game.phase === 'play') drawLogEntry(ctx, game.log.entry);
  ctx.restore();

  drawDisplayPanel(ctx, game);
  drawMissionPanel(ctx, game, list);
  drawOverlays(ctx, game, paused);
}

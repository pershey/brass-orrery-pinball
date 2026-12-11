// Draws one frame, in either of two views. The cabinet view: the cabinet, the playfield and its lamps, the
// mechanisms and the moon, the balls (those on the table under the ramps, those riding a ramp above them),
// the score popups, the two panels and any overlay. The close view: the same table filling the window, a
// camera on the lowest ball, and the score bar.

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
import { CLOSE_ZOOM, followBall, paintNight, drawLogLine, drawScoreBar } from './closeView.js';

export function createRenderer(canvas) {
  return { canvas, ctx: canvas.getContext('2d'), close: false, cameraTop: null, cameraTime: null, cabinet: null, table: null };
}

export function toggleCloseView(renderer) {
  renderer.close = !renderer.close;
  renderer.cameraTop = null;
  return renderer.close;
}

/** The static layers are repainted only when the window's scale, or the view's zoom on the table, changes. */
function cabinetLayer(renderer, scale) {
  if (renderer.cabinet?.scale !== scale) {
    renderer.cabinet = { scale, image: paintLayer(SCREEN.width, SCREEN.height, scale, paintCabinet) };
  }
  return renderer.cabinet.image;
}

function tableLayers(renderer, game, scale) {
  if (renderer.table?.scale !== scale) {
    renderer.table = {
      scale,
      playfield: paintLayer(TABLE.width, TABLE.height, scale, paintPlayfield),
      ramps: paintLayer(TABLE.width, TABLE.height, scale, (ctx) => paintRamps(ctx, game.table.ramps)),
    };
  }
  return renderer.table;
}

/** Everything on the table, drawn in the table's own coordinates. */
function drawTable(ctx, game, lamps, layers) {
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
}

function drawCabinetView(ctx, renderer, game, view, lit, shakeX, shakeY) {
  ctx.drawImage(cabinetLayer(renderer, view.scale), 0, 0, SCREEN.width, SCREEN.height);
  ctx.save();
  ctx.translate(TABLE_X + shakeX, shakeY);
  drawTable(ctx, game, lit.lamps, tableLayers(renderer, game, view.scale));
  if (game.phase === 'play') drawLogEntry(ctx, game.log.entry);
  ctx.restore();
  drawDisplayPanel(ctx, game);
  drawMissionPanel(ctx, game, lit.list);
}

function drawCloseView(ctx, renderer, game, view, lit, shakeX, shakeY) {
  const top = followBall(renderer, game);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, SCREEN.width, SCREEN.height);
  ctx.clip();
  paintNight(ctx);
  ctx.translate(shakeX, shakeY - top * CLOSE_ZOOM);
  ctx.scale(CLOSE_ZOOM, CLOSE_ZOOM);
  drawTable(ctx, game, lit.lamps, tableLayers(renderer, game, view.scale * CLOSE_ZOOM));
  ctx.restore();
  if (game.phase === 'play') drawLogLine(ctx, game.log.entry);
  drawScoreBar(ctx, game, lit.list);
}

export function drawFrame(renderer, game, paused = false) {
  const { canvas, ctx } = renderer;
  const view = fitCanvas(canvas);
  const lit = describeLitShots(game);
  const shake = game.tilt.shake * 5;
  const shakeX = Math.sin(game.time * 90) * shake;
  const shakeY = Math.cos(game.time * 70) * shake * 0.5;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, view.width, view.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.offsetX, view.offsetY);
  if (renderer.close) drawCloseView(ctx, renderer, game, view, lit, shakeX, shakeY);
  else drawCabinetView(ctx, renderer, game, view, lit, shakeX, shakeY);
  drawOverlays(ctx, game, paused);
}

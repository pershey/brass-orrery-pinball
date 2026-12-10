// Screenshot scenes. Each one plays real games with the robot player, from a fixed seed, until the moment
// it describes comes up in play, and stops there: index.html?shot=<name> then draws that frame. Nothing is
// placed by hand: the score, the lights and the balls are wherever the game put them.

import { createGame, updateGame, waitingToLaunch } from '../rules/game.js';
import { createRng } from '../core/rng.js';
import { TICK } from '../physics/world.js';
import { createAutoPlayer, autoPlay } from './autoPlayer.js';

const MAX_GAME_SECONDS = 900;
const MAX_GAMES = 400;

const onRail = (ball) => ball.rail && ball.rail.at > 40 && ball.rail.at < ball.rail.ramp.railLength * 0.55;
const nearFlippers = (ball) => !ball.rail && ball.x < 560 && ball.y > 690 && ball.y < 880;
const amongBumpers = (ball) => !ball.rail && ball.y > 180 && ball.y < 400 && ball.x > 180 && ball.x < 460;

export const SHOT_SCENES = {
  // Three-ball multiball: one ball on a ramp, one kicked by a planet, one coming to the flippers, and no score
  // popup over any of them.
  multiball: {
    seed: 37,   // the first seed from which the robot's game reaches this moment in Chrome
    when: (game) => game.multiball.active && game.table.balls.length === 3
      && game.table.balls.some(onRail) && game.table.balls.some(nearFlippers) && game.table.balls.some(amongBumpers)
      && game.table.bumpers.some((bumper) => bumper.flash > 0.5) && game.missions.completed >= 1 && game.moon.phase >= 3
      && game.table.balls.every((ball) => Math.hypot(ball.x - game.table.moon.x, ball.y - game.table.moon.y) > 60)
      && game.table.balls.every((ball) => game.board.popups.every((popup) => Math.abs(popup.x - ball.x) > 110 || Math.abs(popup.y - 30 - ball.y) > 40)),
  },
  // A mission under way and part done, a full moon just made (its line from the logbook across the table,
  // Moonlight doubling every score), a ball in the bumpers.
  mission: {
    seed: 3,
    when: (game) => game.missions.active >= 0 && game.missions.progress >= 2 && game.moon.moonlight > 8
      && game.log.entry !== null && game.log.entry.age > 0.9 && game.log.entry.age < 3.2
      && game.table.balls.some(amongBumpers) && game.table.bumpers.some((bumper) => bumper.flash > 0.4),
  },
  // The plunger pulled back on the second ball, the skill-shot lane flashing.
  plunge: {
    seed: 1,
    when: (game) => game.ball === 2 && waitingToLaunch(game) && game.table.plunger.charge > 0.38 && game.board.score > 150000,
  },
  // The end-of-ball bonus being counted.
  bonus: {
    seed: 1,
    when: (game) => game.phase === 'bonus' && game.bonus.lines.length >= 6 && game.bonus.multiplier >= 2 && game.bonusTimer < 2.2,
  },
};

/** Plays games from the scene's seed on, robot at the flippers, and returns the first game state that fits. */
export function stageShotScene(name, firstSeed = null) {
  const scene = SHOT_SCENES[name] ?? SHOT_SCENES.multiball;
  const start = firstSeed ?? scene.seed;
  for (let seed = start; seed < start + MAX_GAMES; seed++) {
    const game = createGame({ seed, keepScores: false });
    const player = createAutoPlayer(createRng(seed * 7919));
    while (game.time < MAX_GAME_SECONDS && game.phase !== 'over') {
      updateGame(game, autoPlay(player, game, TICK), TICK);
      game.sounds.length = 0;
      if (scene.when(game)) return { game, seed, found: true };
    }
  }
  return { game: createGame({ seed: start, keepScores: false }), seed: start, found: false };
}

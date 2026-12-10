// Soak test: plays whole games with the robot player, with no browser, and reports whether the physics ever
// lost a ball (through a wall, to NaN, or stuck) and how often each shot on the table was made.
//
//   node tools/soak.mjs [games=20] [maxSecondsPerGame=900]

import { createGame, updateGame } from '../game/src/rules/game.js';
import { createAutoPlayer, autoPlay } from '../game/src/demo/autoPlayer.js';
import { createRng } from '../game/src/core/rng.js';
import { TICK } from '../game/src/physics/world.js';

const games = Number(process.argv[2] ?? 20);
const maxSeconds = Number(process.argv[3] ?? 900);

const totals = {};
const logLines = {};
let badNumbers = 0;
let ballsPlayed = 0;
let playSeconds = 0;
let topSpeed = 0;
const scores = [];
const started = Date.now();

for (let seed = 1; seed <= games; seed++) {
  const game = createGame({ seed });
  const player = createAutoPlayer(createRng(seed * 7919));
  let lastPhase = game.phase;
  while (game.time < maxSeconds) {
    updateGame(game, autoPlay(player, game, TICK), TICK);
    for (const ball of game.table.balls) {
      if (!Number.isFinite(ball.x + ball.y + ball.vx + ball.vy)) badNumbers++;
      topSpeed = Math.max(topSpeed, Math.hypot(ball.vx, ball.vy));
    }
    if (game.phase === 'play') playSeconds += TICK;
    if (game.phase === 'bonus' && lastPhase === 'play') ballsPlayed++;
    lastPhase = game.phase;
    if (game.phase === 'over') break;
  }
  for (const [type, count] of Object.entries(game.stats)) totals[type] = (totals[type] ?? 0) + count;
  for (const [line, count] of Object.entries(game.log.written)) logLines[line] = (logLines[line] ?? 0) + count;
  scores.push(game.board.score);
  console.log(`seed ${String(seed).padStart(2)}  ${game.phase === 'over' ? 'finished' : 'TIMED OUT'}  ${game.time.toFixed(0).padStart(4)} s  score ${game.board.score.toLocaleString('en-US')}`);
}

const need = ['ramp', 'orbit', 'dropTarget', 'dropBank', 'saucer', 'spin', 'bumper', 'sling', 'topLane', 'inlane', 'moon', 'wormhole', 'stargate', 'kickback'];
const missing = need.filter((type) => !totals[type]);
console.log('\nswitch counts:', JSON.stringify(totals));
console.log(`balls played ${ballsPlayed}, mean ball time ${(playSeconds / Math.max(1, ballsPlayed)).toFixed(1)} s, top speed ${topSpeed.toFixed(0)}`);
console.log(`median score ${scores.sort((a, b) => a - b)[Math.floor(scores.length / 2)].toLocaleString('en-US')}`);
console.log(`bad numbers ${badNumbers}, escaped ${totals.escaped ?? 0}, unstuck ${totals.unstuck ?? 0}, shots never made: ${missing.join(', ') || 'none'}`);
console.log(`logbook lines written: ${Object.keys(logLines).length} different`, JSON.stringify(logLines));
console.log(`(${((Date.now() - started) / 1000).toFixed(1)} s of real time)`);
const failed = badNumbers > 0 || (totals.escaped ?? 0) > 0 || (totals.unstuck ?? 0) > 0 || missing.length > 0;
process.exitCode = failed ? 1 : 0;

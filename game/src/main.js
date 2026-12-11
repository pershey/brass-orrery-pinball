// Brass Orrery: boot. Builds the game, wires the keyboard and mouse to it, and runs it at a fixed 120 ticks
// a second while the renderer draws every frame.
//   index.html              play
//   index.html?demo=1       watch the robot player
//   index.html?view=close   start in the close view (V switches views in play)
//   index.html?shot=<name>  draw one frame of a screenshot scene (see demo/shotScenes.js)

import { createGame, updateGame, typeSignature } from './rules/game.js';
import { TICK } from './physics/world.js';
import { createRenderer, drawFrame, toggleCloseView } from './render/drawFrame.js';
import { listenForControls } from './input/controls.js';
import { unlockAudio, toggleMute, toggleMusic } from './audio/mixer.js';
import { playSounds } from './audio/sfx.js';
import { createMusic, playMusic, musicMood } from './audio/music.js';
import { runFixedLoop } from './core/loop.js';
import { createRng } from './core/rng.js';
import { createAutoPlayer, autoPlay } from './demo/autoPlayer.js';
import { stageShotScene } from './demo/shotScenes.js';

const canvas = document.getElementById('table');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const renderer = createRenderer(canvas);
renderer.close = params.get('view') === 'close';

function showShotScene(name) {
  const seed = params.has('seed') ? Number(params.get('seed')) : null;
  const staged = stageShotScene(name, seed);
  if (staged.view === 'close') renderer.close = true;
  drawFrame(renderer, staged.game);
  addEventListener('resize', () => drawFrame(renderer, staged.game));
  status.textContent = `Scene ${name}: seed ${staged.seed}, ${staged.game.time.toFixed(2)} s into the game, score ${staged.game.board.score}`;
  document.documentElement.dataset.shot = staged.found ? 'ready' : 'not-found';
}

function toggleFullScreen() {
  // A browser may refuse (an embedded frame without the permission, say); the game plays on in its window.
  if (document.fullscreenElement) document.exitFullscreen?.();
  else document.documentElement.requestFullscreen?.().catch(() => {});
}

function play() {
  const seed = params.has('seed') ? Number(params.get('seed')) : (Date.now() % 2147483647) + 1;
  const robot = params.has('demo') ? createAutoPlayer(createRng(seed * 7919)) : null;
  const game = createGame({ seed, keepScores: !robot });
  const audio = { mixer: null, played: 0 };   // the mixer exists once the player has pressed something
  const music = createMusic();
  let paused = false;

  const controls = listenForControls(window, (what) => {
    if (what === 'gesture') unlockAudio(audio);
    if (what === 'pause' && game.phase === 'play') paused = !paused;
    // A player who looks away comes back to the ball where they left it. The robot plays on.
    if (what === 'away' && game.phase === 'play' && !robot) paused = true;
    if (what === 'mute' && audio.mixer) status.textContent = toggleMute(audio.mixer) ? 'Sound off' : 'Sound on';
    if (what === 'music' && audio.mixer) status.textContent = toggleMusic(audio.mixer) ? 'Music on' : 'Music off';
    if (what === 'fullscreen') toggleFullScreen();
    if (what === 'view') status.textContent = toggleCloseView(renderer) ? 'Close view' : 'Cabinet view';
  }, (key, held) => typeSignature(game, key, held));

  let announced = '';
  runFixedLoop(TICK, () => {
    if (paused) return;
    updateGame(game, robot ? autoPlay(robot, game, TICK) : controls.read(), TICK);
    playSounds(audio, game.sounds);
    game.sounds.length = 0;
  }, () => {
    drawFrame(renderer, game, paused);
    if (!paused) playMusic(audio.mixer, music, musicMood(game));
    // The same headline the display shows, for screen readers.
    const headline = game.board.callout?.text ?? '';
    if (headline && headline !== announced) status.textContent = `${headline}. Score ${game.board.score}`;
    announced = headline;
  });
}

if (params.has('shot')) showShotScene(params.get('shot'));
else play();

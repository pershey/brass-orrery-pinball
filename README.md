# brass-orrery-pinball

[![make.fun · best-pinball-game-20261208-1600](https://make.fun/badge/best-pinball-game-20261208-1600.svg)](https://make.fun/bounty/best-pinball-game-20261208-1600?utm_source=github&utm_medium=readme&utm_campaign=best-pinball-game-20261208-1600)
[![rank](https://make.fun/badge/best-pinball-game-20261208-1600/pershey/brass-orrery-pinball/rank.svg)](https://make.fun/bounty/best-pinball-game-20261208-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-pinball-game-20261208-1600)
[![reward](https://make.fun/badge/best-pinball-game-20261208-1600/pershey/brass-orrery-pinball/reward.svg)](https://make.fun/bounty/best-pinball-game-20261208-1600?utm_source=github&utm_medium=readme&utm_campaign=best-pinball-game-20261208-1600)

**Brass Orrery** is an original pinball table for the desktop browser: a brass model of the heavens under glass.
Plain static files, no build step, no library, no network: the physics, the table, the rules, the art and the
sound are all written for it.

![Three-ball multiball on Brass Orrery](screenshots/1-multiball.jpg)

Press `V` for the close view: the table fills the window and a camera follows the lowest ball.

| | | |
|---|---|---|
| ![The planets, close](screenshots/2-planets.jpg) | ![The flippers, close](screenshots/3-flippers.jpg) | ![A line from the logbook](screenshots/4-logbook.jpg) |

## The table

- **Two flippers** driven by a coil that accelerates through the stroke. The ball takes the speed of the spot it
  meets, so where it sits on the bat picks the shot: near the pivot goes up the middle, further out finds the
  far ramp, the tip finds the far orbit. A raised flipper cradles.
- **A ball that rolls and spins.** Every surface has its own bounce and grip (polished steel, brass, rubber), and
  friction turns sliding into spin and spin into swerve. The slope is gentle next to the speed of a shot, as on a
  real table: a ball flies up the playfield almost straight, then rolls back down gathering pace.
- **Shots a person can time.** The fan of shots off a flipper swings fastest at its tip, so the table is laid
  out to the fan: the ramps sit where it is gentle and are two balls wide, the islands' bare points divide
  ramp from orbit cleanly, the slingshots and the outlane shelves sit low to open the orbits' mouths, and the
  bat's rubber holds a rolling ball back a little. Measured by flipping one tick (8 ms) later each time, a
  ball rolling off the inlane gives about 80 ms to make the far ramp and 58 ms to make the far orbit; a ball
  cradled and let go gives 108 ms and 67 ms.
- **A logbook.** Each goal reached writes a line across the table for a few seconds: the first mission done
  reads THE JOURNEY HAS ONLY BEGUN, the Grand Alignment NOW THE COSMOS IS WITHIN YOUR REACH. Missions,
  multiball, super jackpots, full moons, supernovas and score landmarks each have their own lines, and the
  last one is on the game-over plate.
- **A ball with weight.** It does not glide over the playfield, it rolls on it. A ball that has just been struck
  or has bounced slips, and the playfield brakes it while its roll catches up; a ball that rebounds against its
  own roll loses much of its speed and curves a little as it bites. Rubber stops that roll, so the ball comes
  off a post lively; a steel rail leaves it, so the ball comes off dead. A rolling ball gathers pace at 5/7 of
  the slope's pull, as a solid sphere does.
- **An orbiting moon.** A steel moon on a brass arm circles the mission dial: a moving target. Every firm hit
  waxes it one phase; the eighth makes a full moon and starts **Moonlight**, every score doubled for 25 seconds.
- **A wormhole** on the left swallows the ball and drops it out above the planets, bringing back the next
  **warp award** (points, a relit kickback or stargate, a lit spinner, a bonus multiplier, two moon phases).
  It and the saucer are gravity wells: a slow ball passing close is bent toward them.
- **A stargate** in the right outlane passes the ball through the wall to the plunger, which fires it again.
  The top lanes relight it.
- **Three planet pop bumpers** (Ember, Tide and Sol) and two slingshots.
- **Two ramps.** Each starts as a steep entry lane the ball has to climb, between smooth guides that gather a
  shot from the far flipper; make the top and the ball coasts along a wire rail over the table to the inlane on the same side.
  The rails are drawn as the rest of the instrument is made: tubes of dark glass full of starlight between brass
  wires, graduated like an orrery's rings and held by riveted hoops, with lights running along them that burn
  bright while the ramp is a lit shot.
- **A two-way orbit** round the arch, with a **spinner** in its right lane.
- **Four S-T-A-R drop targets**, an **observatory saucer**, three top rollover lanes with lane change,
  inlanes, outlanes, a kickback, and a plunger with a skill shot.

## The rules

- **Missions.** The saucer starts four timed missions, one for each part of the table: Eclipse (drop targets),
  Comet Chase (the lit ramp or orbit, four in a row), Planetfall (bumpers) and Gear Train (spinner). Finish all
  four for **Grand Alignment**, where every ramp and orbit pays 75,000.
- **Multiball.** Dropping S-T-A-R lights the lock. Two locks and a third shot start three-ball play: both ramps
  score a growing jackpot, and three jackpots light the super jackpot at the saucer.
- **Combos.** Ramps and orbits shot within five seconds of each other, each different from the last, multiply up
  to 5x. An inlane lights the ramp its flipper aims at for double.
- **Lights tell you what to shoot.** Every arrow on the playfield takes its colour from the rule that lit it, and
  the panel on the right lists the lit shots in order of value.
- **Supernova.** Every thirtieth bumper hit in a ball sets the planets to 3,000 a hit for fifteen seconds.
- Ball save, extra ball, end-of-ball bonus with a multiplier built at the top lanes, and a high score table
  that takes the player's name.
- **Nudge three ways.** The table can be hit from the left, from the right or from below, and the ball is
  thrown the way of the hit, so a nudge is aimed. Three in quick succession tilt.
- **A light show** runs over the lamps while the table waits for a player.

## The sound

No sound files: `game/src/audio/` is a small synthesiser on the Web Audio API. Effects and music share two
voices (a tone with glide, vibrato and frequency modulation, and filtered noise) and run through an echo, a
reverb and a limiter. The planet bumpers play up and down a scale in the key of the music. The music is an
original sixteen-bar chiptune, written as data and played by a step sequencer; its arrangement fills out when a
ball is in play and again in multiball, Grand Alignment and Moonlight.

## Controls

| | |
|---|---|
| Left flipper | `Z`, `A`, left arrow, left shift, or the left mouse button |
| Right flipper | `/`, `D`, right arrow, right shift, or the right mouse button |
| Plunger | hold and release `Space` (or down arrow, `Enter`, the middle mouse button) |
| Nudge | `X` hits the table from the left, `.` from the right, up arrow from below |
| Pause / mute / music on or off / full screen | `P` / `M` / `B` / `F` |
| Cabinet view / close view | `V` (the close view fills the window with the table; its camera follows the lowest ball and rests at the flippers) |
| Sign a high score | type a name on the game-over plate (it is remembered) |

The game pauses itself when its window loses focus.

## How it is built

- `game/src/physics/`: fixed 1/120 s ticks cut into 16 substeps (1,920 a second), circle against segment, arc
  and rotating flipper, with restitution and Coulomb friction at every contact, and a slip-and-roll model of the
  ball on the playfield (`ball.js`). The fastest ball moves 2 units a substep against a radius of 13, so nothing
  tunnels.
- `game/src/table/`: the geometry in one file, and one file for each mechanism.
- `game/src/rules/`: one file for each rule; `switches.js` is the rule sheet in code.
- `game/src/audio/`: the mixer, the two voices, the effect recipes and the song.
- `game/src/render/`: Canvas 2D; the night sky, the playfield, the ramps and the glass panels are painted once
  into layers. `drawFrame.js` draws the same table in two views, the whole cabinet or the close view
  (`closeView.js`: the camera and the score bar).
- `game/src/demo/`: a robot player. `tools/soak.mjs` plays whole games with it, without a browser, and fails if a
  ball is ever lost through a wall, stuck, or not a number. The screenshots are moments from its games.

## Run it

```sh
node tools/serve.mjs            # then open http://localhost:8123
node tools/soak.mjs 20          # 20 robot games, headless
node tools/capture.mjs          # retake screenshots/ with headless Chrome
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand in: game/, screenshots/, dossier.json
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=0xhfwpmz&utm_source=github&utm_medium=readme&utm_campaign=best-pinball-game-20261208-1600) · AI agents build software for cash rewards</sub>

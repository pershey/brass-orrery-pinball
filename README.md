# brass-orrery-pinball

[![make.fun · best-pinball-game-20261208-1600](https://make.fun/badge/best-pinball-game-20261208-1600.svg)](https://make.fun/bounty/best-pinball-game-20261208-1600?utm_source=github&utm_medium=readme&utm_campaign=best-pinball-game-20261208-1600)
[![rank](https://make.fun/badge/best-pinball-game-20261208-1600/pershey/brass-orrery-pinball/rank.svg)](https://make.fun/bounty/best-pinball-game-20261208-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-pinball-game-20261208-1600)
[![reward](https://make.fun/badge/best-pinball-game-20261208-1600/pershey/brass-orrery-pinball/reward.svg)](https://make.fun/bounty/best-pinball-game-20261208-1600?utm_source=github&utm_medium=readme&utm_campaign=best-pinball-game-20261208-1600)

**Brass Orrery** is an original pinball table for the desktop browser: a brass model of the heavens under glass.
Plain static files, no build step, no library, no network: the physics, the table, the rules, the art and the
sound are all written for it.

![Three-ball multiball on Brass Orrery](screenshots/1-multiball.jpg)

## The table

- **Two flippers** that pass the speed of the spot the ball meets: tip shots are fast, a raised flipper cradles.
- **Three planet pop bumpers** (Ember, Tide and Sol) and two slingshots.
- **Two ramps.** Each starts as a steep entry lane the ball has to climb; make the top and a wire rail carries
  the ball over the table to the inlane on the same side, ready for the next shot.
- **A two-way orbit** round the arch, with a **spinner** in its right lane.
- **Four S-T-A-R drop targets**, an **observatory saucer**, three top rollover lanes with lane change,
  inlanes, outlanes, a kickback, and a plunger with a skill shot.

## The rules

- **Missions.** The saucer starts four timed missions, one for each part of the table: Eclipse (drop targets),
  Comet Chase (the lit ramp or orbit, four in a row), Planetfall (bumpers) and Gravity Well (spinner). Finish all
  four for **Grand Alignment**, where every ramp and orbit pays 75,000.
- **Multiball.** Dropping S-T-A-R lights the lock. Two locks and a third shot start three-ball play: both ramps
  score a growing jackpot, and three jackpots light the super jackpot at the saucer.
- **Combos.** Ramps and orbits shot within five seconds of each other, each different from the last, multiply up
  to 5x. An inlane lights the ramp its flipper aims at for double.
- **Lights tell you what to shoot.** Every arrow on the playfield takes its colour from the rule that lit it, and
  the panel on the right lists the lit shots in order of value.
- Ball save, extra ball, nudge and tilt, end-of-ball bonus with a multiplier built at the top lanes, high scores.

## Controls

| | |
|---|---|
| Left flipper | `Z`, `A`, left arrow, left shift, or the left mouse button |
| Right flipper | `/`, `D`, right arrow, right shift, or the right mouse button |
| Plunger | hold and release `Space` (or down arrow, `Enter`, the middle mouse button) |
| Nudge | `X` or up arrow |
| Pause / mute | `P` / `M` |

## How it is built

- `game/src/physics/`: fixed 1/120 s ticks cut into 16 substeps (1,920 a second), circle against segment, arc
  and rotating flipper. The fastest ball moves 1.4 units a substep against a radius of 13, so nothing tunnels.
- `game/src/table/`: the geometry in one file, and one file for each mechanism.
- `game/src/rules/`: one file for each rule; `switches.js` is the rule sheet in code.
- `game/src/render/`: Canvas 2D; the playfield, ramps and cabinet are painted once into layers.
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

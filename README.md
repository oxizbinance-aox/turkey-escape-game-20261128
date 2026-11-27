# Turkey Run — The Great Thanksgiving Escape

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)

**Bounty:** [Make the best turkey escape game — turkey-run-game-01](https://make.fun/bounty/turkey-run-game-01) · $250 pot, top 20 paid · entries close 29 Nov 2026 09:00 WIB.

One turkey. One farmer. One oven. Run.

You are the Thanksgiving turkey, and dinner is in three hours. Escape the farmyard, cross the barnyard, slip through the kitchen and out the freedom gate — while the farmer chases you with a carving knife and the oven blazes behind you.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no install, no network. `game/index.html` opens in desktop Chrome and plays from its own files alone: every picture is drawn on canvas in code and every sound is synthesised live with the Web Audio API.

## Controls

| Key | Action |
| --- | --- |
| ← → or A / D | Steer — left slows the escape, right pushes ahead |
| Space / W / ↑ or left-click | Jump |
| S / ↓ | Slide low under knives and rolling pins |
| Shift or right-click | Dash (short cooldown) |
| H near a haystack | Hide — the farmer searches the hay while you slip away |
| R | Restart after being caught or escaping |
| M | Mute |

## What makes it an escape, not a dodge

- **A farmer who hunts you.** He chases from behind on a proximity meter — the red FARMER bar in the HUD. Stumble or slow down and he closes in; dash, grab corn and keep moving and he falls back. Touch him and you are CAUGHT. At a haystack he stops to search; at every stage gate he corners you ahead of the exit, and the only way past is to jump clean over him.
- **Three stages that grow harder.** The Farmyard (fences, pumpkins, the odd thrown knife) → the Barnyard (tighter gaps, knives twice as often) → the Kitchen (rolling pins, the oven's burning hot zone, knives every few seconds). Each stage has its own sky, palette and music.
- **Hazards with answers.** Fences are jumped, pumpkins are jumped, rolling pins are jumped or slid under, knives are ducked or dashed past, the oven is sprinted through — standing in it burns a heart every moment.
- **Pickups with choices.** Corn kernels are score and they push the farmer back. A golden feather gives speed plus brief invulnerability. A slice of pumpkin pie puts one heart back — worth a detour when you are down to your last.
- **Hiding is a real mechanic.** Press H tucked against a haystack and the turkey vanishes into the straw while the farmer roots through it. It costs time, and time is distance — use it when the farmer is on your tail, not when he is far behind.
- **A reason to run again.** Score, distance to freedom, corn count and best escape are all tracked; the best distance is saved in the browser. Three hearts, one freedom gate at 3000 m, and an ESCAPED screen with a fanfare when you make it.

## Sound

All synthesised, nothing shipped: the gobble, footsteps, knife whoosh, oven sizzle, farmer's shout, the spotted alarm, the caught sting and the escape fanfare — plus an adaptive music sequencer that plays calm on the title screen, tense while chased and frantic in the kitchen. Audio starts on your first key press or click.

## How it is built

Hand-rolled 2D canvas runner, no framework, no vendored library. One clear job per file, named for what it does:

| File | Job |
| --- | --- |
| `game/index.html` | The page: one 1280×720 canvas, one module script |
| `game/src/main.js` | The loop and the state machine: title, play, caught, escaped; spawning, collisions, the danger economy, the freedom gate |
| `game/src/turkey.js` | The player: run, jump, slide, dash, hide, stumble, invulnerability |
| `game/src/farmer.js` | The chaser: gap-based pursuit from the danger meter, searching at haystacks, cornering at gates |
| `game/src/hazards.js` | Fences, pumpkins, rolling pins, thrown knives with a real arc, the oven hot zone, haystacks — and the one overlap test everything uses |
| `game/src/stages.js` | Farmyard → barnyard → kitchen: palettes, pace, spawn tables, the difficulty ramp |
| `game/src/pickups.js` | Corn (+50), golden feather (speed + invulnerability), pumpkin pie (+1 heart) |
| `game/src/render.js` | All canvas art — turkey, farmer, farm and kitchen, parallax scenery — plus the HUD, title and end screens |
| `game/src/audio.js` | Synthesised sound effects and the adaptive music sequencer |
| `game/src/controls.js` | Keyboard and mouse: held state plus one-frame edges, so a held key never double-fires |
| `game/src/shots.js` | Deterministic screenshot states (`?shot=start\|play\|kitchen\|end&seed=N`) built from the same entities the live game uses |
| `game/src/random.js` | Seeded RNG (mulberry32) so runs and screenshots replay from one number |
| `main.ts` | The hand-in: copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library |
| `serve.ts` | The tiny local static server for play-testing |

## Screenshots

Four real renders of the game's own code, taken in headless Chrome from the deterministic shot states:

1. `1-start.jpg` — the title screen, with how to play and the best escape
2. `2-play.jpg` — the farmyard run: HUD, corn line, knife in the air, the farmer closing in
3. `3-kitchen.jpg` — the kitchen: the blazing oven, a rolling pin, a knife overhead, the turkey mid-jump
4. `4-escaped.jpg` — the ESCAPED end screen with the final score and a restart

## Claims

- The game is complete and playable start to finish: title screen, a run with a HUD of score, distance to freedom and three lives, and both a CAUGHT and an ESCAPED end screen, each with a restart.
- The player is a turkey escaping becoming Thanksgiving dinner, chased by a farmer and dodging the oven and the carving knife.
- The farmer chases, searches haystacks and corners the turkey at stage gates.
- Three stages grow harder from the farmyard to the kitchen, ending at a freedom gate.
- All art is original and drawn in code; all sound is synthesised; no file is copied from another game and no external asset is loaded.
- The game runs offline from its own files: no network request, no build step, no account.

## License

MIT — see `LICENSE`.

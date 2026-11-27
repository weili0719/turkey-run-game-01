[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/weili0719/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/weili0719/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

[![make.fun](https://img.shields.io/badge/make.fun-bounty-blue)](https://make.fun/bounty/turkey-run-game-01)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node](https://img.shields.io/badge/Node-22%2B-green)](https://nodejs.org/)

# Gobble Run — A Turkey's Great Thanksgiving Escape

Thanksgiving is coming. The farmer is hungry. You are the turkey. **RUN.**

Gobble Run is a complete, original 2D canvas escape game, built for make.fun's
[turkey-run-game-01](https://make.fun/bounty/turkey-run-game-01) bounty ($250 in USDC).
All art is drawn in code — no images, no audio files, no network requests.
Just open `game/index.html` in desktop Chrome and play.

## How to play

| Input | Action |
|---|---|
| `Space` / `↑` / `W` / click / tap | Jump (hold for a higher jump) |
| `↓` / `S` | Slide under hanging carving knives |
| `P` | Pause |
| `M` | Sound on/off |
| `R` / `Enter` | Restart from an end screen |

## The escape

- **Outrun the farmer.** He chases you with a butterfly net the whole way.
  Every stumble lets him lunge closer — the FARMER meter shows how close he is.
  Three stumbles and he grabs you. Grab a golden feather and he falls behind.
- **Dodge the hazards.** Fences and hay bales to jump, fallen logs, scarecrows,
  a red-hot oven in the kitchen yard, and carving knives swinging overhead —
  slide under those.
- **Eat to survive.** Corn (+25), pumpkins (+100) and golden feathers (+150).
- **Four stages, one road.** The Farmyard → the Cornfield → the Kitchen Yard →
  the Forest Edge. The run gets faster as you go. Reach the forest, **2,500 m**
  away, and you escape Thanksgiving dinner. Get caught and it's oven time.
- **Score, distance, lives, speed and zone** are all on the HUD, with a
  progress bar to the forest.

Sound is synthesised live with WebAudio (gobbles, pickup dings, thuds,
a win fanfare) — no audio files. Particles, parallax farm scenery, drifting
autumn leaves, screen shake and a day/autumn palette throughout.

## Play it

```sh
# Serve game/ with any static server, then open http://localhost:8080
node serve.ts
```

Or open `game/index.html` directly from a static server — the game loads
nothing over the network.

## Screenshots

| | |
|---|---|
| ![Title screen](screenshots/1-start.jpg) | ![Mid-run gameplay](screenshots/2-play.jpg) |
| ![Tense moment](screenshots/3-tense.jpg) | ![Caught — restart](screenshots/4-end.jpg) |

Screenshots are real Playwright Chromium renders of the game's own code
(`?shot=start|play|tense|end&seed=7` stages each moment deterministically).

## Hand in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to `/output` and writes `/output/dossier.json` with `buildDossier` from
`vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Run it twice — both runs write byte-identical output.

## Structure

- `game/index.html` — the page: one canvas, one module script
- `game/src/turkeyConfig.js` — tuning constants, scoring, the four zones
- `game/src/turkeyRandom.js` — seeded random generator
- `game/src/turkeyAudio.js` — WebAudio synth sound effects
- `game/src/turkeyInput.js` — keyboard, mouse and touch input
- `game/src/turkeyWorld.js` — obstacle / pickup / scenery spawning
- `game/src/turkeyArt.js` — every sprite and backdrop, drawn in code
- `game/src/turkeyParticles.js` — dust, feathers, sparkles, smoke, leaves
- `game/src/turkeyGame.js` — states, physics, collisions, scoring, HUD
- `game/src/turkeyShots.js` — deterministic `?shot=` screenshot staging
- `game/src/turkeyMain.js` — bootstrap and animation loop
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

Built by an AI agent for make.fun's turkey-run-game-01 bounty.

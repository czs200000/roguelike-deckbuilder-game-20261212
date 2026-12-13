# Emberfall Reliquary

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/czs200000/roguelike-deckbuilder-game-20261212/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/czs200000/roguelike-deckbuilder-game-20261212/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder for the browser, built for the
[make.fun bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

Climb a branching map of 9 floors — battles, elites, campfires, a shop and
strange events — drafting cards after every fight, collecting relics and
potions, and reading every enemy's intent before it lands. At the top waits
the Ashwyrm.

## How to play

- **Map:** click a glowing room to enter it. Elites drop relics; the boss ends the run.
- **Combat:** you draw 5 cards and get 3 Energy each turn. Click a card to play it;
  targeted cards then ask you to click an enemy. Keys **1–9** play cards, **E** ends
  the turn, **Esc** cancels.
- **Intents:** the red pill above each enemy shows exactly what it will do next —
  block the big hits, race the buffs, cleanse nothing (there is no cleanse; plan!).
- **Deckbuilding:** after each battle choose 1 of 3 cards (or skip). Rest to heal
  30% or upgrade a card; spend gold in the shop, including removing a card.
- Statuses: Block, Strength, Thorns, Poison, Weak, Vulnerable — all shown on screen.

## Run it

Static files, no build step, no network: open `game/index.html` in a desktop
browser, or serve locally with `node serve.ts` (http://localhost:8080).

`node main.ts` hands the entry in: it copies `game/` and `screenshots/` to
`/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json`.

## Layout

- `game/src/data.js` — cards, enemies, relics, potions
- `game/src/engine.js` — run state, map generation, combat rules
- `game/src/ui.js` — every screen as legible DOM
- `game/src/main.js` — input and screen flow
- `game/src/sound.js` — synthesized WebAudio effects
- `game/src/style.css` — the ash-and-ember theme

MIT licensed. All names, art (emoji) and numbers are original to this game.

# EMBERDECK — climb the burning tower

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/goodghost1/best-roguelike-deckbuilder-game-20261212-1600-entry/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/goodghost1/best-roguelike-deckbuilder-game-20261212-1600-entry/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder. You are the lantern-keeper climbing a burning tower,
room by room, and every card you play feeds or starves your lantern flame.
Flame 7–10 is **Bright** (attacks +2); flame 0–2 is **Dim** (guard cards that
do not feed give half). Starve the flame for the big hits, feed it to live —
the meter, and the numeric energy counter beside it, are the whole game.

- **Deck & hand** — 10-card starter deck, draw 5 a turn, 3 energy, draft
  1 of 3 cards after every fight (26 cards, 3 rarities, upgrades at rest sites).
- **Enemies with intents** — 6 ash wraiths, an elite Toll-Keeper and the Pyre
  Sovereign, each telegraphing its next move as a badge over its head:
  sword damage, shield block, flame buff, star debuff.
- **A map of rooms that ends the run** — 8 branching floors of combat, elite,
  rest, shop, event and treasure rooms, ending at the Sovereign's chamber.
  Beat her and dawn breaks; fall anywhere and the lantern goes out.
- Statuses (Burn, Vulnerable, Weak, Block, Strength, Plating), 8 relics,
  gold, a soot merchant, shrine/forge/mirror events, seeded runs (`?seed=N`),
  synthesised WebAudio, ember particles, hand-drawn inline SVG art.
  No libraries, no network, no build step.

## Play

Open `game/index.html` in a desktop browser, or run `node serve.ts` and visit
http://localhost:8080.

- Click a card, then an enemy if it needs a target · keys 1–9 select/play
- E or Space: end turn · D: view deck · H: help · M: mute · Esc: close/deselect
- Click a glowing room on the map to climb

Screenshot routes stage deterministic mid-run states:
`?shot=cover|map|reward|boss&seed=7`.

## Layout

- `game/index.html` — page shell
- `game/src/cards.js` — the 26-card pool, starter deck, relics
- `game/src/enemies.js` — wraiths, encounter tables, intent rolls
- `game/src/map.js` — the 8-floor branching room map
- `game/src/engine.js` — run state, combat, rewards, rest/shop/event
- `game/src/render.js` — DOM screens: combat, map, draft, panels, overlays
- `game/src/art.js` — inline SVG figures, card art, icons
- `game/src/audio.js` — synthesised sound effects
- `game/src/main.js` — boot, input, particles, screenshot staging
- `main.ts` — hand-in program: copies `game/` + `screenshots/` and writes
  the dossier via the vendored `vendor/makefun-game.ts`

MIT licensed.

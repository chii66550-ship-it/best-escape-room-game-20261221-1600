# 🌙 The Glasshouse at Midnight

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/chii66550-ship-it/best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/chii66550-ship-it/best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A one-room escape game in a moonlit botanical glasshouse. You are locked in
after closing time, among the prize blooms. Three locks stand between you and
the dawn garden — and the clue to all of them is hiding in plain sight on the
wall.

## The three locks

1. **The prize drawer** — a three-dial padlock. *"The drawer remembers the
   garden."* The Moon & Bloom chart lists the three prize blooms by height.
2. **The seed vault** — a four-digit keypad, dead until you feed it the fuse
   from the drawer. Its code is the year this house was born, written very
   small on a brass plaque. You will need the lens from the desk.
3. **The iron gate** — a moon-phase dial above a moon-stamped keyhole. Set the
   dial to tonight's moon (circled in red on the chart), then turn the brass
   key from the vault.

Along the way: a watering can, a thirsty moonflower that blooms if you are
kind (+150), a telescope, a field journal that remembers every clue, tiered
hints, and an escape screen with time, score and stars.

## How to play

Serve the game and open it in desktop Chrome — no build step, no network,
no assets; every leaf, rivet and sound is drawn or synthesised in code
(Canvas2D + WebAudio).

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` through any static file server.

**Controls**

- 🖱 **Mouse** — click hotspots to explore; click an inventory item to select
  it, then click where it belongs; click dials, keypad keys and arrows.
- ⌨ **Keyboard** — type digits on the keypad (Backspace clears, Enter tries),
  ←/→ choose a drawer dial and ↑/↓ turn it, ←/→ turn the moon dial,
  **H** hint, **J** journal, **M** mute, **R** restart, **Esc** step back.

## Screenshots

- `screenshots/1-cover.jpg` — the whole room mid-chain: vault + keypad, fuse
  box, prize drawer, wall chart, moonflower, iron gate with moon dial, and an
  inventory of three found items.
- `screenshots/2-keypad.jpg` — the vault keypad close-up, journal clue pinned
  beside it.
- `screenshots/3-moon-dial.jpg` — the gate's moon dial set to tonight's phase,
  brass key in hand.
- `screenshots/4-escape.jpg` — dawn through the open gate: stars, time, score.

Screenshots are real browser renders of staged game states (`?shot=1` … `?shot=4`),
through the game's own renderer.

## Layout

```
game/index.html          page shell (canvas + status line)
game/src/main.js         state, input routing, HUD, lock-chain logic, shot staging
game/src/room-art.js     the glasshouse drawn in Canvas2D (vault, desk, chart, gate…)
game/src/overlays.js     close-ups: chart, drawer dials, keypad, moon dial, journal
game/src/inventory.js    found-items bar, item icons, hint/journal/sound buttons
game/src/puzzles.js      codes, clues, objectives, tiered hints, scoring (pure logic)
game/src/audio.js        WebAudio-synthesised clicks, ticks, clunks and chimes
main.ts                  hands the entry in (copies game/ + screenshots/, writes dossier.json)
serve.ts                 local static server for game/
vendor/makefun-game.ts   the kit's dossier library, unchanged
screenshots/             four real renders of the game
```

## License

MIT — see [LICENSE](LICENSE).

---

Entered on [make.fun](https://make.fun/?ref=s50avpnd&utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

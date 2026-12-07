# Developed in the Dark — a darkroom mystery

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/airdropjepe45-svg/pointclick-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/airdropjepe45-svg/pointclick-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point-and-click mystery set in a red-lit photo darkroom on Alder Lane.
You are Sana, the printer. A stranger left a roll of film on the counter with
a note: *"Develop these. Someone in them is lying."*

## How to play

Open `game/index.html` in desktop Chrome. No network, no build step — the
game is plain canvas and JavaScript.

- **Click what looks usable.** Every hotspot answers back with a verb:
  `USE Enlarger`, `TALK Mrs. Anselm`, `OPEN Bench Drawer`…
- **Develop the film.** On the enlarger, dunk each roll in order —
  Developer, Stop Bath, Fixer — clicking the glowing tray while the needle
  is in the green. Rush it and the print fogs.
- **Look closer.** The magnifier reveals what the photographs hide: a house
  number, a locket in a boy's pocket, a hiding place under the counter.
- **Mind what you tell Mrs. Anselm.** She remembers whether you told her
  true about the number 14 — and what she gives you later depends on it.
- **Three photographs, one liar.** Develop all three, find the silver
  locket, and return it to close the case.
- **Stuck?** The HINT button in the top bar tells you the next step. The
  brass plaque under the enlarger shows which roll is next.

## The puzzles

1. **Chemical timing** — three timed dunks per roll, faster each time.
2. **The drawer's combination** — a two-number lock whose answer hides in
   the first photograph.
3. **The ledger's name** — the delivery boy's name, for players who kept
   their secret from Mrs. Anselm.

## Files

| File | Job |
| --- | --- |
| `game/index.html` | Page shell and canvas |
| `game/src/config.js` | Tuning numbers, palette, hotspots |
| `game/src/state.js` | Game state, inventory, objectives (+ objectiveKey, drives HINT) |
| `game/src/art.js` | Every painted thing (room, characters, photographs) + enlarger job-ticket plaque (`ROLL 1 OF 3` … `ALL ROLLS DEVELOPED ✓`) |
| `game/src/dialogue.js` | Lines and choices, including Mrs. Anselm's memory + HINT lines |
| `game/src/puzzles.js` | Chemical-timing develop + combination lock |
| `game/src/input.js` | Clicks, hover labels, hotspot actions (+ HINT button) |
| `game/src/render.js` | One frame: room, HUD, overlays, dialogue (+ empty inventory slots, HINT button, win-screen epitaph) |
| `game/src/shots.js` | Staged states behind `?shot=` |
| `game/src/sound.js` | WebAudio synth blips (no audio files) |
| `game/src/main.js` | Boot, game loop, pointer input |

All art is hand-drawn with canvas paths; all sound is synthesized. No
copyrighted assets, no external requests.

## License

MIT — see `LICENSE`.

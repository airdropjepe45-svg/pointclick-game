# Build notes — Developed in the Dark (merged version)

**Bounty:** best-point-and-click-game-20261206-2000 ($100, free, deadline 2026-12-08 03:00 WIB)
**Entry dir:** `~/workspace/makefun/pointclick-entry/` — merged game; NOT submitted, NOT pushed, NO repo created.
**Comparison:** `~/workspace/makefun/pointclick-merge-notes.md`

## Concept: A — photo darkroom, "develop the clue" (Muse version as base)

**Title:** *Developed in the Dark* — a darkroom mystery on Alder Lane.
Red-lit palette (deep reds, amber, cream paper) — the opposite of the field's
dark-blue night, so the contact sheet pops. No lighthouse/lantern/keeper/tide,
no Bram/Wren/Mira/Pip. Protagonist **Sana** (the printer); NPC **Mrs. Anselm**
(the shopkeeper); the delivery boy **Joss**.

**Story:** A stranger left a roll of film with a note — "Develop these.
Someone in them is lying." Each developed photograph reveals a hidden detail:
a house number, a locket in a boy's pocket, a hiding place under the counter.

## Merge decision (vs the Codex version, "The Last Tide Bell")

The Muse version won 4 of 5 judge criteria outright (completeness 5–3, depth
5–2, look/originality 5–2, structure 5–1) and tied on polish (4–4). The Codex
concept was unusable — tide/lantern/"The Last ___" is the most saturated angle
in the field (4,880 "last" titles), its cover inventory read Empty/Empty, its
gear reappeared on the shelf after being fitted, and it shipped a
kit-forbidden root `screenshot.png` plus a README with no make.fun badges.
None of its story, setting, title, or names survives. Four mechanics/chrome
ideas were transplanted, adapted:

1. **In-scene status plaque on the puzzle device** (Codex's "GEAR: ?" clock
   plaque) → a brass job-ticket plaque under the enlarger: `ROLL 1 OF 3` →
   `ROLL 2 OF 3` → `ROLL 3 OF 3` → `ALL ROLLS DEVELOPED ✓`
   (`art.js: drawEnlarger` now takes state).
2. **"Empty" placeholder inventory slots** (Codex's pocket strip always shows
   its slots) → the pockets bar renders at least 4 slots; empty ones are
   dashed with `Empty` (`render.js: drawInventory`).
3. **HINT button** (ranked-band chrome the Muse version lacked) → top bar,
   toasts a one-line hint for the current objective (`dialogue.js: HINTS`,
   keyed by objective; `state.js: objectiveKey`; `input.js: HINT_BUTTON`).
4. **Poetic closer on the win screen** (Codex's "A small sound can turn a
   whole sea.", reworded) → "The darkroom keeps its secrets — tonight, it
   gave one back." (`render.js: drawWin`).

## Puzzle flow (3 puzzle steps + NPC memory)

1. **Chemical timing** — develop roll 1 on the enlarger: dunk Developer →
   Stop Bath → Fixer, clicking the glowing tray while the needle is in the
   green. Wrong order or bad timing fogs the print (retry, no waiting).
2. **Magnify photo 1** — the number **14** hides in the window. Telling
   Mrs. Anselm about it (or keeping quiet) is a dialogue choice she
   **remembers**: tell her true and she hands over roll 3 freely; stay
   silent and she demands a true name first — the ledger reveals it is Joss.
3. **Combination lock** — the bench drawer opens with 14 → brass key + a
   note ("The boy always pockets what shines.").
4. **Cabinet** — brass key opens the wall cabinet → roll 2. Develop it,
   magnify it: the locket in the boy's pocket. Show it to Mrs. Anselm.
5. **Roll 3** — develop it (faster needle), magnify it: the locket is under
   the shop counter. Take it, return it to Mrs. Anselm → **CASE CLOSED**
   win screen with photos/time stats.

## Files (single-job, named for what they do)

| File | Job |
| --- | --- |
| `game/index.html` | Page shell and canvas |
| `game/src/config.js` | Tuning numbers, palette, hotspot rects |
| `game/src/state.js` | Game state, inventory, objectives (+ objectiveKey for HINT) |
| `game/src/art.js` | Every painted thing (room, characters, photographs, enlarger plaque) |
| `game/src/dialogue.js` | Lines and choices, incl. Mrs. Anselm's memory + HINTS |
| `game/src/puzzles.js` | Chemical-timing develop + combination lock |
| `game/src/input.js` | Clicks, hover labels, hotspot actions (+ HINT_BUTTON) |
| `game/src/render.js` | One frame: room, HUD, overlays, dialogue (+ empty slots, HINT, epitaph) |
| `game/src/shots.js` | Staged states behind `?shot=` |
| `game/src/sound.js` | WebAudio synth blips (no audio files) |
| `game/src/main.js` | Boot, game loop, pointer input |
| `main.ts` / `vendor/makefun-game.ts` | Kit template, copied unchanged (vendor hash verified vs kit starter: `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`) |
| `LICENSE` (MIT, SPDX line), `README.md` (3 live make.fun badges), `serve.ts`, `shots.json` | Kit/docs |

All art is hand-drawn canvas paths; all sound is synthesized. Zero network
references (only a relative `./src/main.js` script tag). No `screenshot.png`
in the repo root (kit forbids it).

## Play-test result — merged game (headless Chrome 131 via CDP, `node /tmp/cdp-merge-test.mjs`)

- **96/96 checks passed**: full flow title → develop ×3 → magnify ×3 →
  lock (1-4) → cabinet → locket pickup → give locket → WIN, played TWICE:
  branch A (tell-14, free roll 3) and branch B (keep-quiet → ledger names
  Joss → say-Joss, roll 3 earned a different way). New-feature checks:
  HINT button toasts the right hint; objectiveKey tracks the objective.
- **Console errors: 0. Network requests: 11, all localhost; external: 0.**
- One real behaviour found by the stricter merged test and **kept as designed,
  not a bug**: the magnifier stays selected after use (it is the always-ready
  tool), so clicking its slot again puts it away — the test now clicks it
  only when it is not already selected. The pre-merge test never caught this
  because its photo-2 check only verified the photo number, not the magnified
  flag. (Two pre-merge bugs were fixed in the Muse version: a selected
  magnifier blocked the enlarger; the third-roll branch pre-empted the tell-14
  choice.)
- `main.ts` run twice → byte-identical output (`diff -r` clean);
  `dossier.json` 416,871 bytes (< 1,572,864 cap).
- Kit local check (`makefun check --worktree`): **snapshot, license_osi,
  entrypoint pass** (4 passed total). Only failure is `transcripts_present`
  (no bundle yet — merge/submit step's job) and at-submission repo items
  (repo not created, by design).

## Screenshots (real renders of the merged game's own code, 1280×720 JPEG)

| File | State | Size |
| --- | --- | --- |
| `screenshots/1-darkroom.jpg` | Cover: opening scene, Anselm's intro line, 8 labelled hotspots, inventory (Film Roll + Magnifier + 2 Empty slots), objective, HINT button, "ROLL 1 OF 3" plaque | 70,875 B |
| `screenshots/2-developing.jpg` | Chemical-timing puzzle mid-flow, needle in the green, print half-awake | 64,959 B |
| `screenshots/3-reveal.jpg` | Photo 1 magnified, hidden 14 circled in red, Sana's reveal line | 56,842 B |
| `screenshots/4-case-closed.jpg` | Win screen, 3 prints on the drying line, epitaph line, "ALL ROLLS DEVELOPED ✓" plaque | 59,114 B |

All ≤ 256 KiB, long side 1280, short side 720. First alphabetically
(`1-darkroom.jpg`) is the cover.

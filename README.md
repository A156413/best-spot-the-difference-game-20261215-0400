# Twin Lanterns — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/A156413/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/A156413/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A spot-the-difference game with three hand-painted scenes — **Moonlit Harbor**,
**Forest Tea Party** and **Rooftop Sky Market**. Each scene is drawn live by
procedural canvas code (no image files, no network requests) and hides exactly
**8 differences**: a moon that turns full, a rabbit that loses her bow, a clock
that tells a different time. Found differences get a green ring and check badge
on both pictures, with a big "differences left" counter, progress pips, score,
timer, miss counter, three hints per scene, star ratings and synthesized
WebAudio chimes.

## How to play

- **Mouse:** click a difference on either picture — both sides count.
- **Keyboard:** arrow keys move the golden crosshair (mirrored on both
  pictures), `Enter` marks it, `H` spends a hint, `R` restarts the scene,
  `N` / `Enter` advances after a clear.
- Scoring: +100 per find, −25 per miss, −50 per hint, plus a clear bonus that
  rewards a fast finish. Best score is kept in `localStorage`.

## Run

The game is static files under `game/` — serve that folder with any static
server and open it in a desktop browser:

```sh
npx serve game        # or: python3 -m http.server -d game 8080
```

To produce the make.fun hand-in (`game/`, `screenshots/` and `dossier.json`)
with Node 22:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` + `game/style.css` — page, HUD and overlay card
- `game/src/scenes.js` — the three scene painters and the difference tables
- `game/src/main.js` — game state, input, markers, hints and flow
- `game/src/sound.js` — WebAudio-synthesized sound cues
- `main.ts` — copies `game/` + `screenshots/` to the output and writes the dossier
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `screenshots/` — real renders of the game in a browser

<sub>Entered on [make.fun](https://make.fun/?ref=vr99z7h1&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>

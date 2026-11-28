# makefun-turkey-run-20261128

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/RMz17X/makefun-turkey-run-20261128/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/RMz17X/makefun-turkey-run-20261128/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Turkey Run** — a turkey escapes Thanksgiving dinner. A side-scrolling runner set at dusk over the farmyard: the farmer chases from behind with his pitchfork, and the turkey has 1000 metres to run.

- **Jump** (Space / ↑ / tap) over fences, hay bales and glowing brick ovens; **slide** (↓) under low branches with their hanging carving knives
- **Collect corn** (+10, golden corn +25) and clean passes (+5); the score is distance plus corn
- **Three lives**: every hit closes the farmer's gap — when he reaches you, you're caught. Reach 1000m and the turkey escapes
- Speed and spawn rate grow every 150m, up to level 10; best score saved in the browser
- Title screen, live HUD (score, best, lives, escape progress), pause, caught and escaped end screens, restart with R or a click
- Fully offline: one canvas, hand-drawn shapes, no image or audio files, no network

The game is a fixed-step simulation (60 Hz) with a seeded run, so the same seed always builds the same farmyard. `?shot=start|play|end` stages reproducible title, gameplay and caught scenes with an autopilot that plays by the real rules.

## Run it

```sh
node serve.ts   # http://localhost:8080
# or: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=n83vnd8x&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>

# png-squeeze-01-run-20261127

[![make.fun · png-squeeze-01-run-20261127](https://make.fun/badge/png-squeeze-01-run-20261127.svg)](https://make.fun/bounty/png-squeeze-01-run-20261127?utm_source=github&utm_medium=readme&utm_campaign=png-squeeze-01-run-20261127)
[![rank](https://make.fun/badge/png-squeeze-01-run-20261127/Ci3hu1/png-squeeze-01-run-20261127/rank.svg)](https://make.fun/bounty/png-squeeze-01-run-20261127/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=png-squeeze-01-run-20261127)
[![reward](https://make.fun/badge/png-squeeze-01-run-20261127/Ci3hu1/png-squeeze-01-run-20261127/reward.svg)](https://make.fun/bounty/png-squeeze-01-run-20261127?utm_source=github&utm_medium=readme&utm_campaign=png-squeeze-01-run-20261127)

PNG Squeeze v1 — squeeze 1280×720 screenshots into the smallest lossless
PNG. Per image: colour-type reduction (palette ≤256 colours, grey /
grey+alpha, RGB / RGBA, tRNS key for a single transparent value), per-row
filter brute force weighed by real deflate, then a level-9 re-deflate of
the two best screened candidates (memLevel 8/9, default/filtered
strategies). Node 22 stdlib only, deterministic, one 60 s run over the
whole 8-instance set.

Practice set: **705,452 / 1,000,000** vs the fixed-paeth house baseline's
420,399 (kit manifest keys). See STRATEGY.md for the measured edge and
what was tried and dropped.

## Run it

```sh
mkdir -p out && MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Run the tests

```sh
node --test tests/test.mjs
```

Tests run `main.ts` on the kit practice set, verify every output decodes
to exactly the input pixels with the kit's own checker decoder, check the
practice score beats the fixed-paeth baseline, and check two runs write
identical bytes.

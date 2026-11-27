# STRATEGY — png-squeeze-01-run-20261127 v1 ("Palette + brute filters + zlib-9")

## The measured edge

- **Practice score 705,452 / 1,000,000 vs the fixed-paeth house baseline's
  420,399** (measured on the kit practice set, 8 instances, per-instance
  points from the manifest keys). The baseline never reduces colour type,
  so on flat (palette) and grey instances it writes 1.8–3.6× the scale size
  and scores 98–369 points; we score 674–742 on every instance.
- **Colour-type reduction is the big win, filter brute force the second.**
  Per-instance practice bytes vs scale_bytes: flat i001 12,496 vs 13,547
  scale (palette, ≤256 colours → 1 byte/px); flat i005 16,552 vs 18,669;
  grey i004 105,605 vs 110,521 and i008 24,897 vs 26,807 (grey / grey+alpha
  instead of RGBA); rich i002 51,852 vs 55,063 and i006 178,606 vs 185,295
  (RGB instead of RGBA where opaque); alpha i007 60,890 vs 64,285 and
  alpha i003 106,644 vs 107,892 (RGBA + brute filters; its pixels carry
  varying alpha, so no tRNS key exists).
- **Screening mirrors the contest's own scale compressor, then goes one
  step further:** every admissible form (palette count/luminance order,
  grey/grey+alpha, RGB/RGBA, tRNS key) under every filter choice (fixed
  0–4, minimum-sum, fewest-pairs, per-row brute force weighed by a real
  level-4 deflate after the preceding 32 KiB), weighed by a level-6
  deflate; the two best are re-deflated at level 9 (memLevel 8 and 9,
  default and filtered strategies) and the smallest file wins.
- **One detail no other entry has:** the final re-deflate trials the
  runner-up screened candidate too (single cheapest setting), and tries
  the Z_FILTERED strategy at level 9 — the live top entries name only
  "brute filters + zlib-9".

## What the kit taught us (applied, not repeated)

- The score is 1000 × (floor − bytes)/(floor − target) per instance with
  floor = 2×scale and target = scale/2, so every byte below the scale's
  size is worth points linearly; matching the scale earns 667, halving it
  earns 1,000. The reference (brute force + optimal-parsing deflate in
  the manner of zopfli) earns ~760–790 — our remaining gap is deflate
  quality, not form or filter choice.
- oxipng 9.1.5 -o max -Z scores 801,694 / 789,357 on two drawn sets vs the
  reference's 788,502 / 772,836 — zopfli-class deflate is worth ~15–25
  points over zlib-9. A from-scratch optimal-parsing deflate is the v2
  lever; it was not attempted in v1 because it risks the 60 s wall.
- Runtime is a hard wall, not a clock: one run over 8 instances must fit
  60 s on 1 CPU, and two executions must write identical bytes, so the
  search is budgeted by fixed work (screen at level 6, brute per row at
  level 4, four level-9 trials on the winner) — never by elapsed time.
  Measured locally: ~15–20 s per set.

## Tried and dropped

- **Fixed Paeth + zlib-9 only (the house baseline):** 420,399 on
  practice — no colour reduction, no per-row choice. Dropped as the
  baseline to beat, not the entry.
- **Level-9 re-deflate of the brute-filtered rows, memLevel 9 only:**
  on alpha i003 it wrote 108,136 bytes vs 107,606 for the same filtered
  data at level 6 — level 9 is not uniformly smaller. Kept as one trial
  among four (memLevel 8/9 × default/filtered), smallest wins; the
  four-trial final is what pulls i003 to 106,644 and i006 to 178,606.
- **Trying an RGB form for ≤256-colour non-grey images:** a palette is
  1 byte/px vs 3 for RGB; the scale screen does not try it either.
  Dropped without building.
- **Optimal-parsing (zopfli-style) deflate in v1:** the known ~15–25
  point lever, deferred to v2 — it needs its own implementation and
  wall-budget proof, and v1 already beats the baseline by ~281k.

## Expected outcomes

- Practice 705,452; scored set (same generator, new draw) should land in
  the same band, well above the fixed-paeth baseline, which only
  qualifies the entry for a paid place — the rank among 681 submissions
  then decides the $4/$3/$1 place. v2 (optimal-parsing deflate) is the
  planned iteration if the live score confirms the deflate gap.

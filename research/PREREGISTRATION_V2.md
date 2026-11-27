# Pre-registration, part 2 — eccentric orbits and two new data structures

Written on **27 November 2026**, **before** any code for the new methods or the new catalogue existed and before any version-2 timing was made. No timing pilot was run to choose the thresholds below. The version-2 benchmark stores the SHA-256 of this file (with line endings normalised to LF) in `research/results/benchmark_v2.json`. This file was **not** committed to Git before the run, so the Git history alone does not prove the order.

Prepared with AI assistance (Claude Sonnet 5.5) after the supervisor's review of submission #1. The author must read and be able to defend it.

The first experiment ([PREREGISTRATION.md](PREREGISTRATION.md), hypotheses H1–H4, `benchmark.json`) is **unchanged**: its text, its code paths and its results stay as they were. This second experiment adds to it. No threshold of H1–H4 is altered.

## Why

The review asked for two things: orbits that are not circular (real fragmentation debris has eccentric orbits spanning hundreds of kilometres, the case the apogee–perigee filter was designed for), and a better-engineered grid that does not allocate a new `Map` at every time step.

## Methods compared

Same event definition as before (20 s sampling over 5,400 s, 10 km threshold, candidate gate = threshold + maximum relative speed × step, straight-line closest approach inside each step).

| | Method | Idea |
|---|---|---|
| A | Brute force | Reference |
| B+ | Apogee–perigee filter with a safety pad | As before, using each ellipse's perigee and apogee radius. The pad ½·a_rel,max·step² covers the straight-line approximation inside a step, which version 1 did not account for |
| C | Spatial hash grid (version 1 code) | `Map` of arrays, rebuilt every step |
| D | Spatial hash grid with typed arrays | A fixed hash table (`Int32Array` heads and next-pointers), allocated once |
| E | Sweep and prune | Sort by x at every step; compare only objects whose x coordinates are within the gate, then check y and z |

## Catalogues

- **Circular:** the version-1 generator.
- **Eccentric:** the same shares of classes, but every debris object (25 %) is on an ellipse with perigee altitude uniform in 500–900 km and apogee altitude = perigee + uniform 0–800 km, with a random argument of perigee. These ranges are a modelling choice meant to span hundreds of kilometres; they are **not** fitted to a real fragmentation cloud.

Sizes N = 250, 500, 1,000, 2,000; **new** seeds 3001–3025, never used before; 2 catalogues × 4 sizes × 25 seeds = **200 scenarios**, each run by all five methods (1,000 runs). Method order rotates with the seed; one warm-up before timing.

## Hypotheses and decision rules

- **H5 (no misses).** B+, C, D and E report **exactly** the same set of pairs as brute force in all 200 scenarios.
- **H6 (small skies).** Circular, N = 250: grid D is faster than brute force. *Supported* if the lower bound of the 95 % CI of the geometric-mean speed-up is above 1. (Grid C measured 0.97× in version 1.)
- **H7 (allocations).** Circular, **every** N: D is at least 1.3× faster than C. *Supported* if the lower 95 % CI bound of the geometric-mean ratio time(C)/time(D) is above 1.3 at all four sizes.
- **H8 (3-D beats 1-D).** Circular, N = 2,000: D is faster than sweep and prune. *Supported* if the lower 95 % CI bound of time(E)/time(D) is above 1.
- **H9 (ellipses and the classical filter).** At **every** N, the filter B+ removes a **smaller** share of pair checks on the eccentric catalogues than on the circular ones, because a wide ellipse overlaps more shells. *Supported* if the mean reduction is lower at all four sizes.
- **H10 (grid on ellipses).** Eccentric, N ≥ 1,000: D still removes **at least 99 %** of pair checks (mean).

## Analysis

Speed ratios: geometric mean with a 95 % t-interval on the logarithms. Check reductions: arithmetic mean with a 95 % t-interval. An extra scaling sweep (seed 4001, eccentric, up to 16,000 objects, without brute force) is exploratory and tests no hypothesis. Whatever the outcome, it is reported.

## Limitations stated in advance

Two-body motion only (no J2, drag or covariance); synthetic catalogues; timings depend on the machine and the JavaScript engine. Validation on a real TLE snapshot with SGP4 is **not** part of this experiment.

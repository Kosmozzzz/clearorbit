# Pre-registration, part 3 — validation on real orbit data (CelesTrak, SGP4)

Written on **27 November 2026**, **before** the orbit data was downloaded or looked at, before any code of this experiment and before any timing on it. This file was **not** committed to Git before the run, so the Git history alone does not prove the order. Prepared with AI assistance (Claude Sonnet 5.5); the author must read and be able to defend it. Experiments 1 and 2 are unchanged.

## Question

Experiments 1 and 2 used synthetic catalogues and two-body motion. Do the main findings hold on **real** orbits propagated with **SGP4**?

## Data

- One snapshot of the CelesTrak GP data, group `active`, in TLE format, downloaded once from celestrak.org. The file is stored unchanged, with its download time and SHA-256.
- Kept: records that SGP4 can propagate over the whole window and whose mean-element apogee altitude is below 2,000 km (low Earth orbit). Repeated catalogue numbers are kept once. No other filtering: docked or formation-flying objects stay in, and their effect is reported.
- The snapshot has active satellites only: **no debris** and no dead satellites. This experiment therefore does not represent the whole tracked catalogue.

## Propagation and screening

- SGP4 from the `satellite.js` library. The window starts at the latest TLE epoch in the file, rounded up to the next full minute, and lasts 5,400 s, sampled every 20 s.
- All positions and velocities are computed **once, before** screening, and every method reads the same table. Times therefore measure screening only; the SGP4 cost is measured separately. These speed-ups cannot be compared directly with experiments 1 and 2, where propagation was inside the timed loop.
- Same screening code and event definition as before (10 km threshold, candidate gate = threshold + maximum closing speed × step, straight-line closest approach inside each step). The maximum speed and each object's lowest and highest radius are taken from the table. B+ uses those radii with the same safety margin as in experiment 2.
- Positions are in SGP4's own frame (TEME). Only relative positions at the same instant are used.

## Design

N = 250, 500, 1,000, 2,000; for each, 25 random subsets of the snapshot (seeds 5001–5025), each screened by A, B+, C, D, E → 100 scenarios, 500 runs. Method order rotates with the seed; one warm-up. The subsets come from **one** snapshot and overlap, so the confidence intervals describe variation between subsets, not between days.

## Hypotheses and decision rules

- **H11 (no misses).** B+, C, D and E report exactly the brute-force pairs in all 100 scenarios.
- **H12 (work).** At N = 2,000, grid D removes at least 99 % of pair checks (mean).
- **H13 (time).** At N = 2,000, the lower bound of the 95 % CI of D's geometric-mean speed-up over brute force is above 4.
- **H14 (classical filter).** At every N, B+ removes less than 90 % of pair checks (mean).
- **H15 (3-D against 1-D).** At N = 2,000, the lower 95 % CI bound of time(E)/time(D) is above 1.

## Exploratory (tests no hypothesis)

The whole low-Earth-orbit snapshot: B+, C, D, E, and brute force once if it finishes in reasonable time. The measured SGP4 time per position is used to say how much propagation adds to the cost estimate.

## Limitations stated in advance

SGP4 with public TLEs has position errors of the order of a kilometre or more, and there is no covariance, so the close approaches found are **not** collision warnings. The experiment checks whether the methods agree with brute force and how much work they save on realistically distributed orbits, not whether the predicted encounters really happen. Whatever the outcome, it is reported.

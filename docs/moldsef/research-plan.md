# Research plan — ClearOrbit

**Author:** Cosmin MARANDICI, grade 12 „C”, Liceul Teoretic „Orizont”, filiala Durlești · **Supervisor:** Azamat Jauysh · **Category:** III. Information Technology

> This plan was put together on 27 November 2026 from the pre-registrations. It is a summary, not the proof of what was fixed before each run: that is `research/PREREGISTRATION.md` (20 November) `research/PREREGISTRATION_V2.md` and `research/PREREGISTRATION_V3.md` (27 November), with their SHA-256 fingerprints stored in the results. The plans and this summary were drafted with AI assistance.

## 1. Problem and research question

Satellite operators must find every pair of objects that will come closer than a safety distance. The number of pairs grows with the square of the catalogue. **Which screening method keeps this work manageable without missing a single close approach, now that mega-constellations crowd one orbital shell?**

## 2. Hypotheses

**Main hypothesis:** a spatial hash grid will make at least 99 % fewer pair checks and run at least 4× faster than brute force at 2,000 objects, while finding exactly the same close approaches.

- **Experiment 1:** H1 (≥ 99 % fewer checks at N ≥ 1,000); H2 (speed-up above 4 at N = 2,000, lower 95 % bound); H3 (no misses or false pairs in 100 scenarios); H4 (the apogee–perigee filter removes less than 90 % of checks).
- **Experiment 2:** H5 (no misses in 200 scenarios); H6 (typed-array grid faster than brute force at 250); H7 (typed-array grid at least 1.3× faster than the first grid at every circular size); H8 (faster than sweep and prune at 2,000); H9 (the filter removes less on elliptical catalogues); H10 (the grid removes at least 99 % on elliptical catalogues with N ≥ 1,000).
- **Experiment 3 (real orbits, CelesTrak snapshot with SGP4):** H11 (no misses in 100 scenarios); H12 (the typed-array grid removes at least 99 % of checks at 2,000); H13 (speed-up above 4 at 2,000); H14 (the filter removes less than 90 %); H15 (faster than sweep and prune at 2,000).

A hypothesis is supported only if its decision rule holds. The thresholds are not changed after the results are seen, and every result is reported, whatever it is.

## 3. Variables

| Kind | Variables |
|---|---|
| Independent | Screening method (A–E); catalogue size N (250, 500, 1,000, 2,000); catalogue type (circular, or with elliptical debris) |
| Dependent | Pair distance checks; running time; recall and precision against brute force |
| Controlled | Catalogue seed (the same catalogue for every method); 5,400 s window; 20 s step; 10 km threshold; one event definition; one computer and software version; warm-up; rotated method order |

## 4. Materials

A desktop PC (Intel Core i7-9700K), Windows, Node.js 24; TypeScript; the synthetic catalogue generator in `src/utils/screening/population.ts`. For experiment 3: one public CelesTrak snapshot of active satellites and the SGP4 library satellite.js. No hardware prototype, no human participants, no personal data, no animals, no hazardous materials.

## 5. Procedure

1. Write the hypotheses, decision rules, seeds and analysis in the pre-registration.
2. Check the methods on small cases (planted encounter, agreement with brute force) with automated tests. A pilot, if any, uses seeds that are not part of the experiment.
3. Run the benchmark script: `npm run benchmark` (experiment 1) `npm run benchmark:v2` (experiment 2) or `npm run benchmark:v3` (experiment 3, on the stored snapshot). For each of the 25 seeds and each size, build the catalogue, run every method in rotated order, time it and compare its events with brute force.
4. The script stores every run, the machine, and the SHA-256 of the pre-registration in a JSON file.
5. Apply the decision rules; build the figures, the website tables and the documents from the JSON files.

## 6. Data analysis

Per-catalogue speed ratios, summarised as geometric means with 95 % Student-t confidence intervals on the logarithms; check reductions as arithmetic means with 95 % t-intervals; recall and precision per run. The exploratory scaling sweeps test no hypothesis.

## 7. Risks and limitations

| Risk | How it is handled |
|---|---|
| A faster method silently misses approaches | Every run is compared pair by pair with brute force |
| Timing noise or start-up effects | Warm-up, rotated order, 25 catalogues per size, confidence intervals |
| Hypotheses changed after seeing results | Pre-registration with a stored fingerprint |
| Synthetic data differ from reality | Stated as a limitation; validation on real data is the next step |
| AI-written code or text is wrong | Automated tests, checks listed in `docs/AI_USAGE.md`, and the author's own review (in progress) |

## 8. Timeline

| Date | Step | Status |
|---|---|---|
| 20 November 2026 | Platform built; experiment 1 pre-registered and run; poster | Done |
| 26 November 2026 | Supervisor's review of submission #1 received | Done |
| 27 November 2026 | Experiment 2 pre-registered and run; economics, documents and poster revised | Done |
| 27 November 2026 | All three experiments repeated on a second computer (MacBook Air, Apple M2) | Done |
| Next | Author: hand derivations, a start-up check on the defence laptop, review of the new text | To do |
| 27 November 2026 | Experiment 3 pre-registered, data downloaded, run on real orbits | Done |
| Next | Other days, debris catalogues, position uncertainty (a new plan first) | To do |
| Next | Bilingual 3-minute pitch and 7-minute question practice | To do |

## 9. Bibliography

[1] United Nations DGC & UNOOSA (2025). *The Race to Save Space*.\
[2] ESA Space Debris Office (2025). *Space debris by the numbers*.\
[3] Kessler, D. J., Cour-Palais, B. G. (1978). *Journal of Geophysical Research*, 83(A6), 2637–2646.\
[4] Hoots, F. R., Crawford, L. L., Roehrich, R. L. (1984). *Celestial Mechanics*, 33, 143–158.\
[5] Vallado, D. A. (2013). *Fundamentals of Astrodynamics and Applications*, 4th ed.\
[6] Teschner, M. et al. (2003). Optimized spatial hashing for collision detection of deformable objects. *Proc. VMV 2003*, 47–54.

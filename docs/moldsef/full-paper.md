# ClearOrbit: scalable conjunction screening with spatial hashing for the mega-constellation era

**Author:** Cosmin MARANDICI, grade 12 „C”, Liceul Teoretic „Orizont”, filiala Durlești\
**Supervisor:** Azamat Jauysh\
**Category:** III. Information Technology (MoldSEF) · Software (Infomatrix)\
**Version:** 27 November 2026 · Live app: clearorbit-beryl.vercel.app · Code: github.com/Kosmozzzz/clearorbit

## Summary

Satellite operators must repeatedly look for objects that will pass close to each other. The number of pairs grows with the square of the catalogue. We compared screening methods that share one definition of a close approach, so their answers can be checked pair by pair against brute force. In two experiments with hypotheses fixed in advance (300 and 1,000 runs, synthetic low-Earth-orbit catalogues of 250–2,000 objects), a spatial hash grid found exactly the same close approaches as brute force while making over 99.8 % fewer pair checks. A version on pre-allocated typed arrays ran 13.5× faster than brute force at 2,000 objects. The classical apogee–perigee filter removed only about 75 % of checks on circular catalogues and 63 % when the debris moved on ellipses. The advantage is not universal: at 250 objects a simple sweep and prune was faster. A third experiment repeated the test on real orbits (one public snapshot of active satellites, propagated with SGP4): all methods again agreed, and the typed-array grid was 14.4× faster than brute force at 2,000 satellites. Position uncertainty is not modelled, so no result is a collision warning.

## 1. Introduction

More than 40,500 objects larger than 10 cm orbit the Earth [2], and yearly launches grew from about 150 (the 1957–2012 average) to 2,470 in 2022 [1]. Applications already filed could put over a million satellites into orbit [1]. Collisions create fragments that raise the probability of further collisions, the cascade described by Kessler and Cour-Palais [3].

Avoiding collisions starts with **conjunction screening**: finding every pair of objects that will come closer than a safety distance within a time window. With *N* objects there are *N*(*N* − 1)/2 pairs: about 800 million for 40,000 objects, and about 500 billion for a million. Which method keeps this work manageable **without missing a single close approach**?

The project also turns the UN feature *The Race to Save Space* [1] into an interactive web platform with four tools (section 7).

## 2. Background

**Orbit filters.** Hoots, Crawford and Roehrich [4] proposed a sequence of geometric filters that discard pairs which cannot meet. The first of them compares radial shells: if one object's perigee is higher than the other's apogee (by more than the safety distance), the pair can be dropped. The filter is cheap, but it cannot separate objects that share an altitude band.

**Spatial hashing** sorts objects into cells of space and compares only nearby ones. Teschner et al. [7] describe a hash-table version for collision detection of deformable bodies; the multipliers used to hash cell indices in method D come from that work.

**Sweep and prune** keeps objects sorted along an axis and compares only those whose intervals overlap. It is a standard first stage of collision detection in computer graphics [8].

## 3. Question and hypotheses

The main hypothesis: *if conjunction screening sorts objects into a spatial hash grid at each time step, then at 2,000 objects it will make at least 99 % fewer pair checks and run at least 4× faster than brute force, while finding exactly the same close approaches.*

**Experiment 1** (plan dated 20 November 2026, `research/PREREGISTRATION.md`):

| | Hypothesis | Decision rule |
|---|---|---|
| H1 | The grid saves work | At N ≥ 1,000, at least 99 % fewer pair checks than brute force (mean over seeds) |
| H2 | The grid saves time | At N = 2,000, lower 95 % bound of the geometric-mean speed-up above 4 |
| H3 | No misses | The filter and the grid report exactly the brute-force pairs in all 100 scenarios |
| H4 | Crowding weakens the classical filter | The filter removes less than 90 % of checks at every N |

**Experiment 2** (plan dated 27 November 2026, `research/PREREGISTRATION_V2.md`), added after the supervisor's review:

| | Hypothesis | Decision rule |
|---|---|---|
| H5 | No misses | B+, C, D and E report exactly the brute-force pairs in all 200 scenarios |
| H6 | The typed-array grid helps even small catalogues | Circular, N = 250: lower bound of D's speed-up above 1 |
| H7 | Avoiding allocations pays off | Circular, every N: lower bound of time(C)/time(D) above 1.3 |
| H8 | 3-D pruning beats 1-D | Circular, N = 2,000: lower bound of time(E)/time(D) above 1 |
| H9 | Ellipses weaken the classical filter | At every N, B+ removes a smaller share on elliptical than on circular catalogues |
| H10 | The grid keeps its pruning on ellipses | Elliptical, N ≥ 1,000: D removes at least 99 % of checks |

{{sha1}}

{{sha2}}

The first plan was written before the first benchmark run. The second was written before the code and before any timing of experiment 2, and its fingerprint was recorded before the run, but it was **not committed to Git** before the run, so the Git history alone cannot prove the order. Both plans, including their thresholds, were drafted with AI assistance.

**Experiment 3** (plan dated 27 November 2026, `research/PREREGISTRATION_V3.md`), real orbits:

| | Hypothesis | Decision rule |
|---|---|---|
| H11 | No misses on real orbits | B+, C, D and E report exactly the brute-force pairs in all 100 scenarios |
| H12 | The grid saves work | At N = 2,000, D removes at least 99 % of checks |
| H13 | The grid saves time | At N = 2,000, lower bound of D's speed-up above 4 |
| H14 | The classical filter stays weak | B+ removes less than 90 % of checks at every N |
| H15 | 3-D pruning beats 1-D | At N = 2,000, lower bound of time(E)/time(D) above 1 |

The third plan was written, and its fingerprint recorded, before the orbit data were downloaded; it too was not committed to Git before the run.

{{sha3}}

## 4. Materials and methods

### 4.1 Synthetic catalogues

A seeded random generator builds each catalogue, so any run can be reproduced exactly. The mix imitates the shape of the real population (it contains no real objects):

| Class | Share | Altitude | Inclination |
|---|---|---|---|
| Constellation shell, 72 orbital planes | 45 % | 545–555 km | 53° |
| Sun-synchronous satellites | 15 % | 480–620 km | 97.2–98.0° |
| Debris and rocket bodies | 25 % | 700–1,000 km | 65–100° |
| Other low-Earth-orbit objects | 15 % | 350–1,200 km | 0–100° |

In the **elliptical** catalogues of experiment 2, only the debris changes: perigee altitude uniform in 500–900 km, apogee up to 800 km above the perigee, random argument of perigee. These ranges are a modelling choice, not a fit to a real fragment cloud. The other objects are identical to the circular catalogue with the same seed.

### 4.2 Orbit propagation

All motion is two-body (Kepler) motion with μ = 398,600.4418 km³/s² and Earth radius 6,378.137 km. On a circular orbit the argument of latitude grows linearly, u = u₀ + n·t with n = √(μ/r³). On an ellipse the mean anomaly M = M₀ + n·t (n = √(μ/a³)) is converted to the eccentric anomaly E by solving **Kepler's equation** M = E − e·sin E with Newton's method (tolerance 10⁻¹²). The position in the orbit plane is x = a(cos E − e), y = a√(1 − e²)·sin E, and it is rotated into the inertial frame by the argument of perigee ω, the inclination i and the right ascension of the node Ω [5].

### 4.3 One definition of a close approach

All methods use the same rules, so their outputs are comparable:

1. Positions and velocities are sampled every Δt = 20 s over a window of 5,400 s.
2. A pair is a **candidate** at a sample if its distance is at most g = D + v_max·Δt, where D = 10 km and v_max is an upper bound on the closing speed: twice the largest speed of any object (circular speed, or the perigee speed from the vis-viva equation v² = μ(2/r − 1/a)).
3. For a candidate with relative position r and velocity v, the time of closest approach within the step is τ = −(r·v)/|v|², limited to [0, Δt], and the miss distance is |r + vτ|.
4. If the miss distance is at most D, the pair is reported once, at its smallest miss distance over the window.

Straight-line motion inside a step is an approximation. The relative acceleration is at most 2μ/r², so the position error is at most ½·(2μ/r²)·Δt², about 3.5 km in low orbit. Because every method uses the same rules, the comparison between methods is exact; absolute miss distances are approximate.

### 4.4 The five screening methods

| | Method | How it works | Work per time step |
|---|---|---|---|
| A | Brute force | Every pair | N(N − 1)/2 |
| B | Apogee–perigee filter [4] | Once per window, drop pairs whose radial shells are more than D apart (objects sorted by perigee, so most are skipped early); then check the survivors at every step | surviving pairs |
| C | Spatial hash grid | Cubic cells of side g; a `Map` from a packed cell key to a list, rebuilt each step; compare within a cell and with 13 neighbours, so each adjacent pair is seen once | nearby pairs + N insertions |
| D | Typed-array grid | As C, but a hash table allocated once: `Int32Array` of bucket heads and next-object pointers (linked lists); cell indices are compared exactly because cells can share a bucket | same pairs as C |
| E | Sweep and prune [8] | Sort objects by x each step; compare each with the following ones while Δx ≤ g, then test Δy and Δz | sort + pairs within g along x |

In experiments 2 and 3, B is run as **B+**: its shell test gets a safety margin of ½·a_rel·Δt² (about 3.5 km), which makes it provably safe for the straight-line definition above. Experiment 1 ran it without the margin; it still matched brute force in all 100 scenarios.

A caution from development: the first version of method C packed three cell indices into a number above 2⁵³, which silently lost precision and paired objects with themselves. The pilot caught it because the grid reported more events than brute force; the key now uses 16 bits per axis.

### 4.5 Experimental design and statistics

- Sizes N = 250, 500, 1,000 and 2,000; 25 catalogues (seeds) per size.
- Experiment 1: circular catalogues, seeds 1001–1025, methods A, B, C: 100 scenarios, 300 runs.
- Experiment 2: circular and elliptical catalogues, new seeds 3001–3025, methods A, B+, C, D, E: 200 scenarios, 1,000 runs.
- Method order rotates with the seed; one warm-up run precedes timing. Each method is timed once on each catalogue.
- Speed-ups are **geometric means** of per-catalogue ratios with 95 % Student-t intervals on the logarithms. Check reductions are arithmetic means with 95 % t-intervals. The intervals describe variation between catalogues, not repeated timings of one catalogue.
- Correctness: for each run, recall and precision of the reported pairs against brute force.
- Exploratory scaling sweeps up to 16,000 objects (one catalogue per size) test no hypothesis.
- Hardware and software: a desktop PC with an Intel Core i7-9700K (3.6 GHz), Windows, Node.js 24. Pair-check counts do not depend on the machine; times do.

### 4.6 Software architecture

The platform is a static web application (TypeScript, React 19, Vite, Tailwind CSS). Heavy screening runs in a Web Worker. There is no server code and no database.

{{figArch}}

62 automated tests (Vitest) cover the orbit mechanics, SGP4 tables from the real snapshot, a planted head-on encounter, agreement of every method with brute force on random circular and elliptical catalogues, equal pair-check counts for C and D, the economics, the statistics tables, the three translations and the pre-registration fingerprint.

## 5. Results

### 5.1 Experiment 1: H1–H4 supported

{{tableV1}}

{{fig1}}

- **H1:** the grid removed 99.84–99.86 % of pair checks at every size.
- **H2:** at 2,000 objects it was 6.09× faster, with a lower bound of 6.06, above the threshold of 4.
- **H3:** both fast methods had recall and precision of 1.00 in all 200 of their runs.
- **H4:** the classical filter removed only 75.6–76.4 % of checks.

The grid was **not** faster at 250 objects (0.97×, interval 0.91–1.05): building the cells cost as much as checking every pair. In the exploratory sweep, at 16,000 objects the grid needed 4.4 s per window, the filter 69 s, and brute force an estimated 160 s.

### 5.2 Experiment 2: H5–H10 supported

{{tableV2}}

{{fig2}}

- **H5:** no method missed or added a pair in any of the 200 scenarios.
- **H6:** D was 2.40× faster than brute force at 250 objects (lower bound 2.21).
- **H7:** time(C)/time(D) on circular catalogues was 2.42, 2.47, 2.38 and 2.16 for the four sizes; the smallest lower bound was 2.12, above 1.3. C and D made exactly the same pair checks, so the difference comes from the data structure and its implementation, not from pruning.
- **H8:** at 2,000 objects D was 1.46× faster than E (lower bound 1.43).
- **H9:** B+ removed 74.6–75.3 % of checks on circular catalogues and only 62.9–63.0 % on elliptical ones.
- **H10:** on elliptical catalogues with 1,000 and 2,000 objects, D removed over 99.8 % of checks.

**An exception worth stating:** sweep and prune was faster than the typed-array grid at 250 objects (time(E)/time(D) = 0.77 on circular catalogues) and about equal at 500. The grid wins as the catalogue grows.

### 5.3 Scaling (exploratory)

{{tableScaling}}

{{fig3}}

All methods agreed on every close approach up to 16,000 objects. At 16,000, D's advantage over C almost disappeared (4.38 s against 4.49 s). These are single measurements, so they show a trend, not a tested result, and we have not profiled the cause.

### 5.4 Experiment 3: real orbits, H11–H15 supported

**Data.** One download of the CelesTrak [16] group `active` on 27 November 2026 at 19:00 UTC: 15,819 records, of which 15,036 have a mean apogee below 2,000 km. SGP4 (library satellite.js 7.2.0 [17]) propagated all of them over the window. The file is kept in `research/data/`. It contains active satellites only: no debris and no dead satellites.

**A flaw in our own rule.** The plan starts the window at the newest element date in the file. One satellite, XMM-Newton (not itself in low orbit), carried a date about a day after the download, so the window starts on 28 November at 21:44 UTC and the elements were 36.7 hours old (median) at that moment. The rule was applied as written and the run was not repeated. The comparison between methods is unaffected, because all read the same positions, but the positions are less accurate than they could have been.

**Procedure.** All positions are computed once, before screening, and every method reads the same table; times measure screening only, so they are not directly comparable with experiments 1 and 2. Each object's radius range and top speed are taken from the table. The screening code is the same.

{{tableV3}}

- **H11:** no method missed or added a pair in any of the 100 scenarios.
- **H12:** at 2,000 satellites D removed 99.83 % of checks.
- **H13:** D was 14.36× faster than brute force (lower bound 13.82).
- **H14:** B+ removed only 57.1–57.5 % of checks, less than on the synthetic catalogues. We have not analysed the cause.
- **H15:** at 2,000, time(E)/time(D) was 1.48 (lower bound 1.43). At 250, sweep and prune was again faster (0.68), and at 500 they were equal (1.01).

The 100 subsets come from one snapshot and overlap, so the intervals describe variation between subsets, not between days.

**The whole snapshot (exploratory, one run each).**

{{tableFull}}

Of the 13,170 pairs, 54 have a relative speed below 10 m/s: objects flying together, for example modules of the International Space Station that share the same orbit data. They were kept, as the plan said. Public two-line elements have errors of the order of a kilometre or more and carry no uncertainty, so these pairs are **not** collision warnings. The result also repeats the synthetic sweep: at this size D and C are nearly equal (4.1 s and 4.2 s).

Computing the positions with SGP4 took 3.2 s for the whole snapshot, about 0.78 µs per position: nearly as much as screening with the grid, and negligible beside brute force.

### 5.5 Replication on a second computer

On 27 November 2026 all three benchmark scripts were run again, with the same code, seeds, plans and orbit file, on a **MacBook Air (Apple M2)** with macOS and Node.js 26.13.1. The original runs used a Windows desktop PC (Intel i7-9700K, Node.js 24). The new result files are in `research/results-macbook-m2/`; the originals are unchanged.

All 1,800 runs were compared one by one: **pair checks and numbers of close approaches are identical in every run**, recall and precision are 1.00, and **all fifteen hypotheses are supported** again. Times differ:

| At N = 2,000: speed-up over brute force [95 % CI] | Desktop i7-9700K | MacBook Air M2 |
|---|---|---|
| Experiment 1, grid C (H2, threshold 4) | 6.09× [6.06–6.11] | **4.44× [4.42–4.46]** |
| Experiment 2, circular, grid D | 13.50× [13.19–13.81] | 12.62× [12.55–12.68] |
| Experiment 3, real orbits, grid D (H13, threshold 4) | 14.36× [13.82–14.93] | 15.12× [14.60–15.65] |
| Experiment 3, whole snapshot, brute force / grid D | 139.9 s / 4.1 s | 100.3 s / 3.1 s |

**What this changes.** H2 holds on the second computer, but with a much smaller margin, so the speed-up of the first grid depends strongly on the machine and engine. In experiment 1 on the M2, grid C was slower than brute force at 250 objects (0.72× [0.67–0.77]); on the desktop it was about equal (0.97×). The two machines also differ in operating system and Node.js version, so the cause of a time difference cannot be assigned to the processor.

### 5.6 Confusion matrices

Each faster method is compared with brute force. The unit is one pair of objects in one scenario, added up over all scenarios; a **positive** is a pair that brute force reports as a close approach. The values come from the stored runs of the desktop PC.

{{tableConfusion}}

No method has a false negative or a false positive. Brute force is the reference of our shared definition, not real-world truth: the matrices show that the faster methods lose nothing, not that the predicted approaches really happen. True negatives are by far the largest group, so plain "accuracy" would be close to 100 % even for a poor method; recall and precision are the meaningful measures.

## 6. Economic analysis

### 6.0 Cost to build and to run the prototype

| Item | Cost | Basis |
|---|---|---|
| Programming tools and libraries (TypeScript, React, Vite, satellite.js and others) | No licence fee | Open-source software |
| Orbit data (CelesTrak) | No fee | Public download, 27 November 2026 |
| Source-code hosting (GitHub, public repository) | USD 0 (free) | Reported by the team |
| Web hosting and address (Vercel, a vercel.app subdomain) | USD 0 (free plan) | Reported by the team; a static site with no server or database |
| Computers | No purchase recorded for the project | Existing computers were used |
| AI coding assistant (Claude Code) | USD 25 | Reported by the team; no receipt is kept in the project |
| Working time | About 14 hours, not priced | Estimate reported by the team; not timed |

The money paid that the team reports is **USD 25**, for the AI assistant. The working time is not converted into money, so this is **not** the full economic cost of building the prototype.

### 6.1 Compute cost of operational screening

Operational screening looks further ahead than one orbit. We assume a **7-day lookahead** (112 windows of 90 minutes) screened **3 times a day** as new orbit data arrive, and a cloud price of USD 0.05 per CPU-hour (a round figure in the AWS EC2 on-demand range checked on 20 November 2026 [9]). Brute force uses the measured cost per pair check from experiment 1. The grid time is that of method C, the original grid, extrapolated beyond 16,000 objects with the exponent fitted between 8,000 and 16,000 objects.

{{tableCosts}}

At 1,000,000 objects brute force would keep about 2,430 processor cores busy day and night; the grid needs about 2. **With propagation.** Every method must also compute each position. Adding the SGP4 time per position measured in experiment 3 (in JavaScript, one core) gives:

{{tableCostsSgp4}}

Three cautions apply. The figures are **lower bounds**: position uncertainty (covariance) adds cost to every method. Going from 16,000 to 1,000,000 objects is a 62-fold extrapolation, which memory limits could change. And a real service would also need tracking data, which usually costs far more than computing.

### 6.2 Existing services

| Service | What it is | Public price (checked 27 November 2026) |
|---|---|---|
| ClearOrbit | Open-source research and teaching prototype; synthetic catalogue; no covariance or collision probability | 0 € (MIT licence) |
| EU SST collision avoidance [6] | Official EU service for spacecraft owners and operators | Free with registration; the European Commission states it is open to users outside the EU [10] |
| Kayhan Pathfinder Classroom [11] | Commercial conjunction assessment packaged for university space programmes | Subscription, no figure published |
| LeoLabs Collision Avoidance [12] | Commercial service on the company's own tracking data | No public price found; 2020 press reports say it depends on the number of satellites [13] |
| Ansys STK [14] | Commercial mission-analysis software with close-approach tools; academic licensing exists | No public price found |

ClearOrbit does **not** replace these services: an operator with a real satellite should use an operational warning service, and EU SST is free. Its value is for teaching and research: a university or CubeSat team can run, inspect and modify every step at no cost and without sending data anywhere. The statements about LeoLabs and Ansys come from search results and not from a price list, so they should be re-checked before the competition.

### 6.3 What better planning is worth in propellant

Two examples from the platform's planners, priced at the SpaceX rideshare rate of USD 7,000 per extra kilogram [15]:

| Example | Heavier option | Lighter option | Saved | Launch cost avoided |
|---|---|---|---|---|
| Disposal of a 250 kg satellite at 750 km (hydrazine, 5-year rule) | Controlled re-entry: 21.7 kg | Lower the orbit just enough: 13.3 kg | 8.4 kg (39 %) | USD 58,900 |
| Visiting 4 derelicts in one sun-synchronous band | A random order (average of all 24): 144.2 kg | Best of all 24 orders: 79.1 kg | 65.1 kg (45 %) | USD 456,000 |

The two rows are separate missions, so they are **not added together**. Lowering the orbit ends in an uncontrolled re-entry, acceptable only when the risk to people on the ground is low. In this example the nearest-neighbour (greedy) order is also the best one. Targets with very different inclinations would need tonnes of propellant, so real missions choose targets in one band, as here.

## 7. The platform

Each of the four tools matches one of the solutions in the UN feature [1]: a **deorbit planner** (natural orbit lifetime with an exponential atmosphere [5], the 25-year and 5-year rules, Δv and propellant); a **clean-up mission planner** (your order against greedy and exhaustive search); a **collision screener** that runs methods A, B and C live in the browser, with the close approaches on a rotating globe; and a **space-law page** with the five UN treaties, a quiz and a personal pledge. Further pages explain the problem. The site is available in English, Romanian and Russian. Methods D and E are in the code and the benchmark but not in the live screener.

## 8. Limitations

1. **Data.** Experiments 1 and 2 use synthetic catalogues. Experiment 3 uses real orbits, but only one snapshot, only active satellites (no debris), and elements older than intended (section 5.4).
2. **Models.** Two-body motion in experiments 1 and 2; SGP4 in experiment 3. No covariance or probability of collision, and predicted encounters were not checked against any operational source.
3. **Straight-line steps** give miss distances with errors up to about 3.5 km.
4. **Two computers, one kind of engine.** The main figures come from a desktop PC; a MacBook Air M2 repeated all runs (section 5.5). Both used Node.js, and times differ noticeably between them.
5. **One timing per catalogue.** Confidence intervals reflect differences between catalogues, not repeated measurements.
6. **Extrapolation** of costs to large catalogues (section 6.1).
7. **Process:** the second and third plans were not committed to Git before their runs, and all three plans were drafted with AI assistance.

**Informal peer check.** As reported by the team on 28 November 2026, the site was opened, tried and analysed by four other students of Liceul Teoretic „Orizont”, filiala Durlești, who are authors of the other projects in the group. The date, tasks, notes and measurements were not recorded, so no results are claimed. This is not a formal usability test. No formal usability test or field test has been done; a protocol with blank record sheets is prepared in docs/USABILITY_TEST.md.

## 9. Responsible AI and privacy

An AI coding assistant (Claude Code by Anthropic, models Claude Opus 5.5 and Claude Sonnet 5.5) was used to write code and tests, to run the benchmarks, to draft all three pre-registrations, the website text and these documents, and to check public pricing pages. Prompts and checks are logged in `docs/AI_USAGE.md`, including the checks the author still has to carry out. Benchmark numbers come only from running the scripts. No AI-generated images are used. The app has no accounts, analytics or cookies; settings and quiz scores stay in the visitor's browser.

## 10. Conclusions

- A spatial hash grid found **every** close approach that brute force found, with over 99.8 % fewer pair checks, on circular and elliptical catalogues.
- **The data structure matters** at moderate sizes: the same grid on pre-allocated typed arrays ran 2.0–2.5× faster and reached 13.5× the speed of brute force at 2,000 objects, but the gain almost vanished at 16,000.
- The **classical shell filter** removes about 75 % of checks in a crowded sky and only 63 % when debris is elliptical, which favours spatial methods.
- On **real orbits** every method again agreed with brute force, and D was 14.4× faster at 2,000 satellites.
- **Next steps:** repeat on snapshots from other days and with debris catalogues; repeat the timings in a different JavaScript engine; add position uncertainty.

## References

[1] United Nations DGC & UNOOSA (2025). *The Race to Save Space*. un.org/en/content/feature/theracetosavespace\
[2] ESA Space Debris Office (2025). *Space debris by the numbers*. European Space Agency.\
[3] Kessler, D. J., Cour-Palais, B. G. (1978). Collision frequency of artificial satellites: the creation of a debris belt. *Journal of Geophysical Research*, 83(A6), 2637–2646.\
[4] Hoots, F. R., Crawford, L. L., Roehrich, R. L. (1984). An analytic method to determine future close approaches between satellites. *Celestial Mechanics*, 33, 143–158.\
[5] Vallado, D. A. (2013). *Fundamentals of Astrodynamics and Applications* (4th ed.). Microcosm Press.\
[6] EU Space Surveillance and Tracking. *Services*. eusst.eu/services (accessed 27 November 2026).\
[7] Teschner, M., Heidelberger, B., Müller, M., Pomeranets, D., Gross, M. (2003). Optimized spatial hashing for collision detection of deformable objects. *Proc. Vision, Modeling, and Visualization (VMV 2003)*, 47–54.\
[8] Cohen, J. D., Lin, M. C., Manocha, D., Ponamgi, M. (1995). I-COLLIDE: an interactive and exact collision detection system for large-scale environments. *Proc. 1995 Symposium on Interactive 3D Graphics*.\
[9] Amazon Web Services. *Amazon EC2 On-Demand Pricing*. aws.amazon.com/ec2/pricing/on-demand (accessed 20 November 2026).\
[10] European Commission, Defence Industry and Space (1 July 2026). *EU SST celebrates 10 years of operations*. defence-industry-space.ec.europa.eu/eu-sst-celebrates-10-years-operations-10-years-space-safety-and-sustainability-made-eu-2026-07-01_en (accessed 27 November 2026).\
[11] Kayhan Space (19 March 2024). *Kayhan Space unveils Pathfinder Classroom*. kayhan.space/newsroom (accessed 27 November 2026).\
[12] LeoLabs (2022). *Collision Avoidance product sheet*. leolabs.space/wp-content/uploads/2022/08/LeoLabs-Collision-Avoidance-Product-Sheet-2022.pdf (search result, 27 November 2026).\
[13] TechCrunch (13 May 2020). *LeoLabs launches its global satellite monitoring and collision avoidance service* (search result, 27 November 2026).\
[14] Ansys. *Ansys STK*. ansys.com/products/missions/Ansys-stk (search result, 27 November 2026).\
[15] SpaceX rideshare list price, USD 7,000 per additional kg, as reported by Payload, *SpaceX increases rideshare prices*, payloadspace.com/spacex-increases-rideshare-prices (accessed 20 November 2026).\
[16] CelesTrak (T. S. Kelso). *GP data, group "active"*. celestrak.org/NORAD/elements (downloaded 27 November 2026).\
[17] satellite.js, version 7.2.0 (MIT licence): SGP4 in JavaScript. github.com/shashwatak/satellite-js

**THEMATIC CATEGORY:** III. Information Technology\
**PROJECT TITLE:** ClearOrbit — Scalable Conjunction Screening with Spatial Hashing for the Mega-Constellation Era, with an Interactive Platform for Space Sustainability\
**AUTHORS:** Cosmin MARANDICI\
**GRADE:** Grade 12 (12 „C”)\
**INSTITUTION:** Liceul Teoretic „Orizont”, filiala Durlești

## 1. AIM OF THE RESEARCH & SCIENTIFIC HYPOTHESIS

More than 40,500 objects larger than 10 cm orbit the Earth [2], and launches grew from about 150 satellites a year (1957–2012 average) to 2,470 in 2022 [1]. Operators must repeatedly check pairs of objects for close approaches, and the number of pairs grows with the square of the catalogue.

This research hypothesises that implementing a **spatial hash grid** at every time step will make **at least 99 % fewer** pair distance checks and screen **at least 4× faster** than brute force at 2,000 objects, while finding **exactly the same** close approaches; and that the classical apogee–perigee filter [4] will remove **less than 90 %** of checks when 45 % of the objects share one constellation shell (H1–H4). Two further experiments test elliptical debris orbits and two more data structures (H5–H10), and real satellite orbits (H11–H15).

## 2. TOPICALITY, SCIENTIFIC VALUE & ECONOMIC APPLICABILITY

Filed applications could put over a million satellites into orbit [1], and every collision creates debris that raises the risk of the next one (the Kessler cascade) [3]. Screening that scales is a precondition for safe operations.

**Computing cost.** A realistic run looks 7 days ahead (112 windows of 90 minutes), here repeated 3 times a day (an assumption). At the measured 4.62 ns per pair check and USD 0.05 per CPU-hour, brute force would cost about USD 1,700 a year for 40,000 objects, USD 66,500 for 250,000 and USD 1.06 million for 1,000,000 (about 2,430 processor cores running non-stop). The grid would cost about USD 21, USD 167 and USD 800 (2 cores): **98.8 %, 99.7 % and 99.9 % less**. Adding the SGP4 propagation time measured in experiment 3 to both methods, the grid costs about USD 35, 256 and 1,160 a year and still saves **97.9 %, 99.6 % and 99.9 %**. All are lower bounds, because position uncertainty adds cost, and values above 16,000 objects are extrapolated.

**Alternatives.** Spacecraft operators can get EU SST collision-avoidance warnings free of charge [6]. For the commercial options checked (Kayhan Space, LeoLabs, Ansys STK) no public price was found. ClearOrbit is free to use (open source, runs in a browser, no licence fee). The team reports USD 25 paid to build it (AI assistant; free web-hosting plan) and about 14 working hours (an estimate, not priced). It is a research and teaching prototype for universities and CubeSat teams, not a replacement for an operational service.

**Propellant**, from the platform's own planners: for a 250 kg satellite at 750 km, lowering the orbit to meet the 5-year rule instead of a controlled re-entry saves 8.4 kg (39 %, about USD 58,900 of launch cost at USD 7,000/kg; acceptable only if an uncontrolled re-entry is safe). Visiting four derelicts of one orbital band in the best order instead of a random one saves 65 kg (45 %, about USD 456,000).

## 3. METHODOLOGY, ARCHITECTURE & EQUIPMENT USED

A seeded generator builds synthetic low-Earth-orbit catalogues: 45 % constellation shell (545–555 km, 53°, 72 planes), 15 % sun-synchronous, 25 % debris at 700–1,000 km, 15 % other. Experiment 1 uses circular two-body orbits; experiment 2 adds elliptical debris (perigee 500–900 km, apogee up to 800 km higher), solving Kepler's equation by Newton's method [5]. Experiment 3 uses one CelesTrak snapshot (celestrak.org, 27 November 2026) of 15,036 active low-orbit satellites, propagated with SGP4 (satellite.js). All methods share one event definition (samples every 20 s for 90 minutes; candidate gate = 10 km + maximum closing speed × 20 s; straight-line closest approach inside each step; 10 km threshold), so results are compared pair by pair. **Methods:** A, brute force; B, apogee–perigee filter (with a safety margin of about 3.5 km in experiments 2 and 3); C, spatial hash grid with cells as wide as the gate, comparing each cell with itself and 13 neighbours; D, the same grid in pre-allocated typed arrays; E, sweep and prune along one axis. **Design:** 4 sizes (250–2,000 objects) × 25 seeds per catalogue type: 100 scenarios and 300 runs in experiment 1, 200 scenarios and 1,000 runs in experiment 2, and 100 random subsets of the real snapshot (500 runs, positions computed before timing) in experiment 3. Method order rotates and a warm-up precedes timing; speed-ups are geometric means with 95 % confidence intervals. Hypotheses and decision rules were written before each run and their SHA-256 fingerprint is stored with the results (the second and third plans were not committed to Git before their runs). **Equipment:** TypeScript, React, Vite, Web Workers, 62 automated tests; a desktop PC with an Intel i7-9700K, Node 24. **Responsible AI and privacy:** an AI assistant (Claude, Anthropic) helped write code, text and the experiment plans; prompts are logged, and the code is checked by automated tests. No personal data is used.

## 4. EXPERIMENTAL DATA ANALYSIS & BENCHMARK RESULTS

**Experiment 1 (H1–H4 supported).** The grid made 99.84–99.86 % fewer pair checks. Its speed-up grew from 0.97× [0.91–1.05] at 250 objects to 1.75× at 500, 3.28× at 1,000 and **6.09× [6.06–6.11] at 2,000**. Recall and precision were 1.00 in all 200 runs of the two fast methods. The classical filter removed only 75.6–76.4 % of checks.

**Experiment 2 (H5–H10 supported).** No method missed or added a close approach in any of the 200 scenarios. At 2,000 objects on circular orbits, speed-ups over brute force were **13.5× [13.2–13.8]** for D, 9.3× for E, 6.2× for C and 2.6× for B. On circular orbits D was 2.2–2.5× faster than C at every size, and 2.4× faster than brute force even at 250 objects, where E was faster still (3.1×). On elliptical debris the filter removed only 62.9–63.0 % of checks (74.6–75.3 % on circular orbits), while D still removed over 99.8 % at 1,000 and 2,000 objects. In an exploratory sweep (one catalogue per size), C and D needed 4.5 s and 4.4 s per window at 16,000 objects, E 11.6 s and B 109 s.

**Experiment 3, real orbits (H11–H15 supported).** All methods again reported identical pairs. At 2,000 satellites D made 99.8 % fewer checks and was **14.4× [13.8–14.9]** faster than brute force (E 9.7×, C 6.1×, B 1.4×); the filter removed only about 57 % of checks; at 250, E was again faster than D. On the whole snapshot all five methods found the same 13,170 pairs (54 of objects flying together, such as Space Station modules): D 4.1 s, brute force 140 s. Because one record was dated a day ahead, the elements were 36.7 h old (median) at the window start. These pairs are not collision warnings. **Replication:** on a second computer (MacBook Air M2) all 1,800 runs gave identical pair checks and pairs, and all fifteen hypotheses held; H2 held by a smaller margin (4.44× [4.42–4.46] instead of 6.09×). Figures 1–3 are in the Visual Annex.

## 5. CONCLUSIONS

- All fifteen hypotheses were supported: the spatial grid found every close approach that brute force found with over 99.8 % fewer checks, and its typed-array version was 13.5× faster than brute force at 2,000 objects.
- Limits found: at 250 objects sweep and prune beats the grid, and at 16,000 the typed-array advantage almost disappears. The real-data test covers one snapshot of active satellites without debris or position uncertainty.
- The working web app runs brute force, the filter and the grid live; the classical filter weakens in crowded and elliptical skies, which favours spatial methods.

## 6. BIBLIOGRAPHY

[1] United Nations DGC & UNOOSA (2025). *The Race to Save Space*. United Nations.\
[2] ESA Space Debris Office (2025). *Space debris by the numbers*. European Space Agency.\
[3] Kessler, D. J., Cour-Palais, B. G. (1978). Collision frequency of artificial satellites: the creation of a debris belt. *Journal of Geophysical Research*, 83(A6), 2637–2646.\
[4] Hoots, F. R., Crawford, L. L., Roehrich, R. L. (1984). An analytic method to determine future close approaches between satellites. *Celestial Mechanics*, 33, 143–158.\
[5] Vallado, D. A. (2013). *Fundamentals of Astrodynamics and Applications* (4th ed.). Microcosm Press.\
[6] EU Space Surveillance and Tracking. *Services*. eusst.eu/services (accessed 27 November 2026).

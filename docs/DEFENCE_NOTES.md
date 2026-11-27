# Defence notes

Preparation for the author. The derivations are **yours to do on paper**. This page gives only the starting point and a number to check your result against. When a derivation works, photograph it and add a logbook entry with that day's date.

Constants: μ = 398,600.4418 km³/s², R = 6,378.137 km, g₀ = 9.80665 m/s².

## 1. One formula per tool, by hand

| Tool | Derive | Starting point | Check your numbers |
|---|---|---|---|
| 01 Deorbit planner | The Δv of one retro burn that lowers the perigee from a circular orbit, then the propellant it needs | Vis-viva v² = μ(2/r − 1/a); the rocket equation Δv = Isp·g₀·ln(m₀/m₁) | Burn at 750 km to a 50 km perigee: Δv ≈ 195.6 m/s. For 250 kg and Isp 220 s: ≈ 21.7 kg of propellant |
| 02 Clean-up mission | The plane-change cost Δv = 2·v·sin(Δi/2), and why it is done at the higher orbit | Two velocity vectors of equal length v with angle Δi between them | From the start orbit (550 km, 97.5°) to T6 (640 km, 98.0°): Hohmann ≈ 48.8 m/s, plane change ≈ 65.8 m/s (v at 640 km ≈ 7.536 km/s), total ≈ 114.6 m/s |
| 03 Collision screener | The time of closest approach τ = −(r·v)/\|v\|² | Minimise \|r + v·t\|² with respect to t | r = (100, 50, 0) km, v = (−10, −2, 0) km/s: τ ≈ 10.577 s, miss ≈ 29.42 km |
| 04 Space law | This page has no physics. Use the impact calculator on the Problem page instead: E = ½·m·v² (ask the supervisor whether this is accepted) | Kinetic energy; a 1,500 kg car at 100 km/h for comparison | 30 g at 10 km/s: 1.5 MJ ≈ 2.6 cars ≈ 360 g of TNT |

Extra, because experiment 2 depends on it:

- **Kepler's equation with Newton's method.** Write f(E) = E − e·sin E − M and derive the update E ← E − f(E)/f′(E). For e = 0.1, M = 1 rad, starting at E = 1: after one step E ≈ 1.088953, after two E ≈ 1.088598.
- **The candidate gate** g = 10 km + v_max·20 s. Explain why a pair farther apart than g at a sample cannot come within 10 km before the next sample. For a catalogue whose lowest object is at 550 km: v ≈ 7.585 km/s, so g ≈ 313 km.

## 2. Your own computer

The three benchmarks have been repeated on a MacBook Air (Apple M2); know those numbers too (paper, section 5.5), especially why the H2 speed-up is smaller there (answer: we have not found out). Before the competition, at least check that the project starts on the computer you will use at the stand.

Run these on the computer you will use at the stand, then log its processor, memory, Node version and the main numbers:

```bash
npm install
npm test
npm run benchmark        # experiment 1, a few minutes
npm run benchmark:v2     # experiment 2, longer
npm run benchmark:v3     # experiment 3, real orbits (needs a few hundred MB of free memory)
```

**Careful:** all three scripts overwrite the result files. First copy `research/results/` to a safe place, or run them on a separate Git branch, so the original results stay as they are. Report your numbers **next to** the originals. Pair checks and found events must match exactly; times will differ. If a verdict changes on your computer, report that too.

## 3. Questions the jury may ask

Answer each one aloud, without notes, in English and in Romanian. Check your answer in the file named.

**`screen.ts`**

1. Why do all methods use the same event definition? What would go wrong otherwise?
2. Why must the grid cell be at least as wide as the gate?
3. Why does the grid check only 13 neighbours and not 26?
4. What was the cell-key bug? Why is 2⁵³ a limit for JavaScript numbers?
5. In method D, what are `head` and `next`? Why compare cell indices again inside a bucket?
6. C and D make exactly the same pair checks. So why is D faster? What have you **not** measured about it?
7. Why can sweep and prune beat the grid at 250 objects, and why does it lose at 16,000?
8. Why can the apogee–perigee filter remove only about 75 % here? Why less on ellipses?
9. What is the 3.5 km safety margin, and where does it come from?

**`orbit.ts`**

10. What are inclination, right ascension of the node, argument of perigee and mean anomaly?
11. Why is the fastest speed on an ellipse at perigee?
12. Why is the upper bound on the closing speed twice the fastest speed?
13. What does two-body motion leave out, and which effect would matter most over 7 days?

**`deorbit.ts` and `removal.ts`**

14. Why does a satellite lower down decay much faster? What is a scale height?
15. How reliable is the lifetime estimate? What changes with solar activity?
16. Lowering the orbit needs less propellant than a controlled re-entry. Why would an operator still choose re-entry?
17. Why is trying all orders limited to 8 targets? (8! = 40,320.)
18. What is assumed about the right ascension of the node in the clean-up tool, and why does it matter?

**Method and economics**

19. What is a pre-registration? Why is the fingerprint useful, and what can it **not** prove for experiment 2?
20. Why was each threshold chosen (99 %, 4×, 90 %, 1.3×)? Form your own reasons; the plans were drafted with AI help, so say so if asked.
21. Why a geometric mean for speed-ups?
22. What do the confidence intervals show, and what do they not show (one timing per catalogue)?
23. EU SST is free. What is ClearOrbit for, then?
24. Which economic numbers are measured, which are assumed (3 runs a day, USD 0.05) and which are extrapolated?
25. What did the AI do, what did you do, and how did you check it?

**Real data (experiment 3)**

26. What is a two-line element set, and what is SGP4? How accurate is it?
27. Why were all positions computed before timing? Why can the speed-ups not be compared with experiments 1 and 2?
28. What was wrong with the rule for the window's start time, and why was the run not repeated?
29. Why are the 13,170 pairs not collision warnings? Why do Space Station modules appear?
30. What is missing from the `active` group, and how could that change the results?

**An honest answer to prepare.** If you cannot explain something, say so and say how you would find out.

## 4. Sources to read before the defence

The references of `docs/moldsef/full-paper.md`. Read at least the UN feature, the ESA page, the abstract and filter description of Hoots et al. (1984), and the hashing section of Teschner et al. (2003).

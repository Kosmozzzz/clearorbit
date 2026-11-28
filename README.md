# 🛰️ ClearOrbit — the race to save space

**Earth's orbit is filling up.** More than 40,000 tracked pieces of debris, over a million smaller fragments, and launches that went from about 150 satellites a year to 2,470 in 2022. ClearOrbit turns the UN's call to keep outer space safe and sustainable into four hands-on tools — and a pre-registered experiment on the algorithm that has to keep up with it all.

Built on the UN global issue **[Outer space](https://www.un.org/en/global-issues/outer-space)** and the UN feature **[The Race to Save Space](https://www.un.org/en/content/feature/theracetosavespace/)**. Entry for **MoldSEF 2027** (III. Information Technology) and **Infomatrix 2027** (Software Development) by **Cosmin Marandici** (“Orizont” Theoretical Lyceum, Durlești branch), supervised by **Azamat Jauysh**.

### 🔴 Live app → [clearorbit-beryl.vercel.app](https://clearorbit-beryl.vercel.app)

### 📦 Source code → [github.com/Kosmozzzz/clearorbit](https://github.com/Kosmozzzz/clearorbit)

---

## 1. What it does

| Page | What you can do |
|---|---|
| **Home** | The Space Age timeline (1957 → 2022), the launch explosion as an animated chart, how satellites power daily life and four SDGs, and a live 3D Earth drawn from the same synthetic catalogue the research uses |
| **The problem** | Debris by size (ESA), an impact-energy calculator (a 30 g bolt at 10 km/s = 2.6 cars crashing), an interactive **Kessler cascade** you trigger with a click, the 2007/2009/2021 events, a 100-year population model with three policies, threats to nations, the space economy |
| **The way forward** | The four solutions from the UN feature, each with a real example and *the catch* |
| **01 Deorbit planner** | Natural orbital lifetime from altitude, mass, area and solar activity; check against the 25-year (UN/IADC) and 5-year (FCC 2022) rules; Δv and propellant to comply by lowering the orbit or by controlled re-entry |
| **02 Clean-up mission** | Pick derelict targets in your own order; compare Δv and propellant with the greedy route and the best of every permutation |
| **03 Collision screener** | Generate up to 3,000 objects, run brute force, the apogee–perigee filter and the spatial hash grid side by side (in a Web Worker), see the close approaches on a rotating globe |
| **04 Space law** | The five UN treaties, the 2007/2019/2024 instruments, a 6-question quiz (best score saved) and a 5-point personal pledge (shown in the sidebar) |
| **Research** | Both pre-registered experiments, with results read straight from `research/results/`, the scaling sweep, the economics, a comparison with existing services and the propellant examples |

Everything works without an account. Settings, the quiz score and the pledge are saved only in the visitor's browser (`localStorage`, validated on load). Available in **English, Romanian and Russian**.

## 2. The research (MoldSEF block)

**Question.** Conjunction screening checks pairs of objects for close approaches. Pairs grow with the square of the catalogue — 40,000 objects make about 800 million pairs. Which method keeps this tractable without missing a single approach, now that mega-constellations crowd one shell?

**Hypothesis.** *If conjunction screening sorts objects into a spatial hash grid at each time step, then at 2,000 objects it will make at least 99 % fewer pair checks and run at least 4× faster than brute force, while finding exactly the same close approaches.*

All methods share one definition of a close approach (20 s samples over 90 minutes, 10 km threshold), so their answers are compared pair by pair with brute force.

| | Method |
|---|---|
| A | Brute force (reference) |
| B | Apogee–perigee filter (Hoots et al., 1984); **B+** adds a ≈ 3.5 km safety margin |
| C | Spatial hash grid (proposed) |
| D | The same grid on pre-allocated typed arrays |
| E | Sweep and prune |

Timings below come from a **desktop PC** (Intel i7-9700K, Node 24). All three experiments were repeated on a **MacBook Air (Apple M2, Node 26)**: pair checks and events were identical in all 1,800 runs and H1–H15 held, but times differ (H2: 4.44× instead of 6.09×). Files: `research/results-macbook-m2/`.

### Experiment 1 — circular orbits (H1–H4)

Plan: [research/PREREGISTRATION.md](research/PREREGISTRATION.md). 100 scenarios, 300 runs. All four hypotheses were supported.

| N | Grid C: fewer checks | Grid C speed-up (95 % CI) | Filter B: fewer checks | Missed approaches |
|---|---|---|---|---|
| 250 | 99.84 % | 0.97× [0.91–1.05] | 75.6 % | 0 |
| 500 | 99.85 % | 1.75× [1.73–1.77] | 76.4 % | 0 |
| 1,000 | 99.86 % | 3.28× [3.27–3.29] | 76.4 % | 0 |
| 2,000 | 99.85 % | **6.09× [6.06–6.11]** | 76.4 % | 0 |

### Experiment 2 — elliptical debris and better data structures (H5–H10)

Plan: [research/PREREGISTRATION_V2.md](research/PREREGISTRATION_V2.md) (written before the code and any timing; not committed to Git before the run). 200 new scenarios, 1,000 runs. All six hypotheses were supported, with no missed or false close approach.

Speed-up over brute force, circular catalogues:

| N | B+ | C | D | E |
|---|---|---|---|---|
| 250 | 2.07× | 0.99× | 2.40× | **3.12×** |
| 500 | 2.35× | 1.77× | 4.38× | 4.51× |
| 1,000 | 2.51× | 3.34× | **7.94×** | 6.62× |
| 2,000 | 2.56× | 6.24× | **13.50×** | 9.27× |

With elliptical debris the filter removes only 63 % of checks (75 % on circular catalogues); D still removes over 99.8 % at 1,000 objects or more.

**Honest findings:** at 250 objects sweep and prune beats the grid. In the exploratory sweep, D's advantage over C almost disappears at 16,000 objects (4.38 s against 4.49 s; single measurements, cause not profiled). 
### Experiment 3 — real orbits (H11–H15)

Plan: [research/PREREGISTRATION_V3.md](research/PREREGISTRATION_V3.md), written before the data were downloaded (not committed to Git before the run). One [CelesTrak](https://celestrak.org) snapshot of active satellites (27 November 2026), propagated with SGP4 ([satellite.js](https://github.com/shashwatak/satellite-js), MIT). 100 random subsets, 500 runs. All five hypotheses were supported.

At 2,000 satellites: D **14.4×** faster than brute force, E 9.7×, C 6.1×, B+ 1.4×; the filter removes only 57 % of checks. On all 15,036 low-orbit satellites every method found the same 13,170 pairs (54 of them flying together, such as Space Station modules): D 4.1 s, brute force 140 s (single runs). Positions are computed before timing. Active satellites only, no debris; because one record was dated a day ahead, the elements were 36.7 h old (median) at the window start. **These are not collision warnings.**

### Economics

7-day operational lookahead (112 windows of 90 minutes), 3 runs a day (assumed), measured 4.62 ns per brute-force check, USD 0.05 per CPU-hour. Two-body motion, so a **lower bound**; above 16,000 objects the grid time is extrapolated. With the SGP4 time measured in experiment 3 added to both methods, the grid costs ≈ USD 35 / 256 / 1,160 a year and still saves 97.9 % / 99.6 % / 99.9 %.

| Cloud cost per year | 40,000 | 250,000 | 1,000,000 |
|---|---|---|---|
| Brute force | ≈ USD 1,700 | ≈ USD 66,500 | ≈ USD 1,060,000 (≈ 2,430 cores) |
| Grid (C) | ≈ USD 21 | ≈ USD 167 | ≈ USD 800 (2 cores) |
| Saved | 98.8 % | 99.7 % | 99.9 % |

Collision warnings from **EU SST are free** for spacecraft operators. ClearOrbit (0 €, open source) is a research and teaching prototype, not a replacement; the comparison with commercial services is in the [research paper](docs/moldsef/full-paper.md). Propellant examples from the planners: 8.4 kg (39 %) saved on a disposal and 65 kg (45 %) on a four-target clean-up (separate missions, not added together).

### Confusion matrices and cost to build

Against brute force, every faster method has **0 false negatives and 0 false positives** in all three experiments; the full tables are in the [research paper](docs/moldsef/full-paper.md) (section 5.6; the numbers are filled in when the PDF is built). This compares methods with each other, not with real events.

**Cost to build (reported by the team):** USD 25 for the AI assistant, GitHub and Vercel free, about 14 working hours (an estimate, not priced). The software libraries and the orbit data have no licence fee. This is not the full economic cost (paper, section 6.0).

Reproduce: `npm run benchmark`, `npm run benchmark:v2` and `npm run benchmark:v3`. **They overwrite the files in `research/results/`**, so copy them first if you want to keep the originals.

### Testing with people

**Informal peer check (not a formal test).** As reported by the team on 28 November 2026, the site was opened, tried and analysed by four other students of Liceul Teoretic „Orizont”, filiala Durlești, who are authors of the other projects in the group. The date, tasks, notes and measurements were not recorded, so no results are claimed.

A formal usability and classroom test **has not been run yet**. The [test kit](docs/USABILITY_TEST.md) has the tasks, the questionnaire and blank record sheets.

A [site map and layout diagram](docs/design/layout.svg) was drawn on 28 November 2026 from the finished app.

## 3. Software & hardware

| | |
|---|---|
| Language | TypeScript 6 |
| UI | React 19, React Router 7, Tailwind CSS 4, Lenis (smooth scroll) |
| Build / test / lint | Vite 8, Vitest 5, oxlint |
| Graphics | Canvas 2D (Earth, orbits, cascade) and hand-written SVG charts — no chart or 3D library |
| Heavy work | Web Worker (the screener never freezes the page) |
| Storage | Browser `localStorage`, re-validated on every load; no server, no database, no cookies |
| Hosting | Vercel (static, SPA rewrite in `vercel.json`) |
| Hardware | Any laptop or phone with a modern browser |

## System architecture

Everything runs in the visitor's browser or, for the research, on the author's side with Node. There is no server code or database.

```mermaid
flowchart LR
  subgraph Browser["Visitor's browser (static files from Vercel)"]
    UI["React interface<br/>EN / RO / RU"]
    WW["Web Worker<br/>screener: methods A, B, C"]
    LS[("localStorage<br/>settings, quiz, pledge")]
    UI <--> WW
    UI <--> LS
  end
  ENGINE["TypeScript engine<br/>src/utils"]
  DATA[("CelesTrak snapshot<br/>research/data")]
  BENCH["Benchmark scripts<br/>research/ (Node)"]
  JSON[("Result files<br/>research/results")]
  DOCS["Poster and MoldSEF PDFs"]
  ENGINE --> UI
  ENGINE --> WW
  ENGINE --> BENCH
  DATA --> BENCH
  BENCH --> JSON
  JSON --> UI
  JSON --> DOCS
  TESTS["Vitest tests"] --> ENGINE
```

## 4. Project structure

```
src/
  utils/screening/   orbit mechanics (circular and Kepler), synthetic catalogues, five screening methods (+ tests)
  utils/             deorbit, removal routes, cascade model + toy simulation, impact, economics, storage (+ tests)
  workers/           screening Web Worker
  components/        Earth scene, Kessler simulation, orbit view, charts, layout
  pages/             one file per page
  i18n/              en / ro / ru + a test that keeps the three in step
research/            three pre-registrations, three benchmark scripts, stats, orbit snapshot, raw results
docs/                AI usage log, defence notes, 3-minute pitch (EN/RO)
docs/moldsef/        abstract, visual annex, research paper, research plan, logbook (Markdown + PDF), A0 poster
```

## 5. Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test               # 62 tests
npm run lint
npm run build
npm run benchmark      # experiment 1; rewrites research/results/benchmark.json
npm run benchmark:v2   # experiment 2; rewrites research/results/benchmark_v2*.json
npm run benchmark:v3   # experiment 3 on the stored orbit snapshot; rewrites benchmark_v3*.json
npm run docs:moldsef   # rebuilds the MoldSEF PDFs (needs Google Chrome)
```

Deploy: push to GitHub, import the repo in Vercel (framework preset **Vite**), no environment variables needed.

## 6. Sources

- UN DGC & UNOOSA, *The Race to Save Space* (2025); United Nations, *Global issues: Outer space*
- ESA Space Debris Office, *Space debris by the numbers* (2025) and *Space Environment Report* (2024)
- NASA Orbital Debris Program Office, *Orbital Debris Quarterly News*
- UNOOSA, *Space Debris Mitigation Guidelines* (2007) and *Guidelines for the Long-term Sustainability of Outer Space Activities* (2019)
- Kessler, D. J. & Cour-Palais, B. G. (1978). Collision frequency of artificial satellites: the creation of a debris belt. *J. Geophys. Res.* 83(A6), 2637–2646
- Hoots, F. R., Crawford, L. L. & Roehrich, R. L. (1984). An analytic method to determine future close approaches between satellites. *Celestial Mechanics* 33, 143–158
- Vallado, D. A. (2013). *Fundamentals of Astrodynamics and Applications*, 4th ed. (exponential atmosphere table)
- Teschner, M. et al. (2003). Optimized spatial hashing for collision detection of deformable objects. *Proc. VMV 2003*, 47–54

**To check before the competition:** service terms checked on 27 Nov 2026 (sources in the research paper), and prices checked on 20 Nov 2026 — launch USD 7,000/kg is the SpaceX rideshare list price (USD 350,000 for 50 kg, USD 7,000 per extra kg); USD 0.05 per CPU-hour is a round figure inside the AWS EC2 on-demand range for compute-optimised Linux instances (≈ USD 0.036–0.053 per vCPU-hour, us-east-1 / us-west-1).

## 7. Responsible AI

An AI coding assistant (Claude, by Anthropic: Opus 5.5 and Sonnet 5.5) helped write code, tests, text, the pre-registrations and the competition documents. The code is covered by automated tests, the numbers on the site name their source, benchmark numbers come only from running the scripts, and no AI-generated images are used. The log of prompts and checks, including what the author still has to verify, is in [docs/AI_USAGE.md](docs/AI_USAGE.md).

## Licence

[MIT](LICENSE). No third-party images: every visual is drawn in code.

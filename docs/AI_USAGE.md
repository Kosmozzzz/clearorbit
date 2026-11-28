# AI usage log — ClearOrbit

Infomatrix (criterion 09, Responsible AI) and MoldSEF ask that every AI tool, model and prompt be cited, and that AI output be checked by people. This log covers the whole project.

## Tool and models

| Date | Tool | Model |
|---|---|---|
| 20 November 2026 | Claude Code (desktop app), by Anthropic | Claude Opus 5.5 (`claude-opus-5-5`) |
| 27 November 2026 | Claude Code (desktop app), by Anthropic | Claude Sonnet 5.5 (`claude-sonnet-5-5`) |

**Used for:** scaffolding the app, writing code and tests, running the benchmark scripts, drafting the three pre-registrations (including the hypotheses and their thresholds), drafting page text in three languages, drafting the documents in `docs/`, building the poster, and searching and reading public web pages to check prices and service terms.

**Not used for:** images (every visual is drawn in code or is a screenshot of this project); benchmark numbers, which come only from running the scripts.

## Prompts

The wording is the team's own (Romanian where the prompt was in Romanian). Messages about signing in to GitHub and deploying are left out.

1. *(20 Nov 2026)* The project guidelines (MoldSEF & Infomatrix track, rubric, roadmap, templates) were pasted, followed by: "The project theme is about "Outer Space" the link of the problem: https://www.un.org/en/global-issues/outer-space. Project should look like this: https://www.un.org/en/content/feature/theracetosavespace/#header. I have looked at the site and the ideas are good and the solutions too. So please do something similar. Components like (language, database, routers, local storage, frameworks should be the same as the last projects "climawatch", "wasteland", "dropwise" (Vercel and Github too))"
2. *(20 Nov 2026)* "nume: Marandici Cosmin / Scoala: Orizont Fileala Durlesti / Mama lui Cosmin a citit siteul in rusa si a spus ca e bine iar eu in engleza si il aprob si eu / Pretul verifical tu prin google"
3. *(20 Nov 2026)* "12-a C"
4. *(20 Nov 2026)* "Cosmo lea citit in romana, fa posterul A0"
5. *(20 Nov 2026)* "dami qrurile"
6. *(27 Nov 2026)* The supervisor's review of submission #1 (sent 26 Nov) was pasted, followed by: "These are the new guidelines for Cosmos Project."
7. *(27 Nov 2026)* "nu ai acces la Githubul lui Cosmo/" (a question about GitHub access while the work was running)
8. *(27 Nov 2026)* "ce mai ai de facut din reportul profului?" (what is left from the supervisor's review)
9. *(27 Nov 2026)* "da, fă și validarea cu date reale" (do the validation with real data too)
10. *(27 Nov 2026)* Short progress questions while the work ran ("ce mai ai de facut si ce am eu/coso de facut", "tu dai bataie mai departe", "cat dureaza?", "ok")
11. *(27 Nov 2026)* Step-by-step help to run the three benchmarks on a MacBook (terminal output pasted for checking). Only the result files written by the scripts are used
12. *(27 Nov 2026)* The track guide was pasted again with "ce mai ai de facut acum?"; after the assistant listed what was missing, "da": confusion matrices, an architecture diagram in the README and a cost-to-build table
13. *(27 Nov 2026)* The cost figures: "1.free plan 2.25$ 3.14hr" (Vercel plan, AI cost, working hours)

Every later prompt is added here on the day it is used, in the team's own words.

## What the AI produced, and how it was checked

| Output | How it was checked |
|---|---|
| Orbital mechanics (circular orbits, Hohmann, plane change, rocket equation) | Unit tests against textbook values: 7.67 km/s and 92.4 min at 400 km; LEO→GEO ≈ 3.9 km/s; position stays on its circle, velocity ⟂ radius |
| Eccentric (Kepler) orbits | Tests: solves M = E − e·sin E; equals the circular formula when e = 0; obeys vis-viva; stays between perigee and apogee; repeats after one period; velocity equals the numerical derivative of the position |
| Screening methods (brute force, apogee–perigee filter, two grids, sweep and prune) | Tests on a planted head-on encounter, on far-apart objects, and on random circular and eccentric catalogues where every method must report exactly the brute-force pairs; the typed-array grid must check exactly as many pairs as the first grid. **A real bug was caught this way on 20 Nov:** the first grid packed cell indices into a number that lost precision, so objects were paired with themselves. Fixed before experiment 1; recorded in the pre-registration |
| SHA-256 of the pre-registration | A test checks that Windows and Unix line endings give the same hash and that it still matches the one stored with experiment 1 |
| Atmospheric lifetime model | Density table compared with Vallado (2013) Table 8-4; tests that lifetime grows with altitude, falls with solar activity, and that the "compliant altitude" really meets the rule |
| Kessler cascade toy | First version saturated in under 10 s (unrealistic); measured in Node and changed so only fragment-on-intact hits create debris; a test checks the chain is neither instant nor absent |
| Economics (7-day screening cost, propellant summary) | Unit tests: 112 windows per lookahead, the cost formula, savings never negative, examples equal to the planners' defaults |
| Statistics | Student-t critical values checked against a table; geometric mean used for speed-up ratios |
| Statistics on the site | Each one traced to its source (UN feature, ESA, NASA ODQN); counts below 10 cm marked as estimates; illustrative models marked "Model, not a forecast" |
| Experiment 3 on real orbits (27 Nov) | Plan written before the download; tests that all methods match brute force on real orbits and that tabulated velocities match the change of position; a flaw in the start-time rule was found afterwards and reported. SGP4 itself comes from the satellite.js library (MIT) and was not re-validated. Data: CelesTrak |
| MoldSEF documents, defence notes, pitch (27 Nov) | Figures and result tables are generated from the benchmark files; numbers in the running text were typed and compared with them by the AI. The new references 7 and 8 of the paper were looked up (the page range of 8 was not confirmed, so it is not given). **The author has not yet reviewed these documents** |
| Prices and service terms (27 Nov) | EU SST free access and Kayhan's subscription read on their official pages; LeoLabs and Ansys STK pricing from search results (no public price found). To re-check before the competition |
| Romanian and Russian text | An automated test checks that every key, list length and placeholder matches English. **Native speakers must still read every page**, including the text added on 27 Nov |

Note: the original benchmarks (20 and 27 November) ran on a desktop PC with an Intel i7-9700K. On 27 November all three were repeated on a MacBook Air (Apple M2), which is not the author's own defence laptop (`research/results-macbook-m2/`).

## 28 November 2026: gaps against the track guide

At the request of a classmate helping the author, Claude Code (model claude-sonnet-5-5) checked the project against the track guide, wrote down the informal peer check as the team reported it, prepared a usability and classroom test kit (not run), drew a site map and layout diagram from the finished app, added logbook entry #11 and rebuilt the PDFs. No benchmark was run again. The author has not yet checked these changes.

## Human responsibilities (to be completed by the team)

- [x] Read the site as it was on 20 Nov in English (team) and Russian (a native speaker) — approved
- [x] Read the Romanian pages as they were on 20 Nov (Cosmin Marandici) — approved
- [ ] Read the text added on 27 Nov (Research page, experiment 2, comparison and propellant tables) in English, Romanian and Russian
- [ ] Re-derive at least one formula per tool by hand and record it in the logbook (see `docs/DEFENCE_NOTES.md`)
- [x] Launch price set to USD 7,000/kg (SpaceX rideshare list price, 2026); cloud price USD 0.05/CPU-hour checked against AWS EC2 on-demand (≈ 0.036–0.053 per vCPU-hour) — 20 Nov 2026
- [ ] Re-run `npm run benchmark`, `benchmark:v2` and `benchmark:v3` on your own defence laptop and log the hardware and the numbers
- [ ] Read and be able to defend all three pre-registrations, including why each threshold was chosen
- [ ] Be able to explain every algorithm in `screen.ts`, `orbit.ts` and `deorbit.ts` in the Q&A without notes
- [ ] Read every document in `docs/moldsef/` and `docs/PITCH.md`; change what is not true or what you cannot defend
- [ ] In the logbook, fill in "Author's own part" and the authorship box
- [ ] Run the usability and classroom test in `docs/USABILITY_TEST.md` and log the real results on that day
- [ ] Make your own commits for your own changes from now on

## Privacy

No accounts, analytics or cookies. The only stored data is the visitor's own settings, quiz score and pledge, in their browser's `localStorage`.

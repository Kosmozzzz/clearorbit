/**
 * Experiment 2, pre-registered in PREREGISTRATION_V2.md: five screening methods on circular and eccentric catalogues.
 * Run with `npm run benchmark:v2`. Writes research/results/benchmark_v2.json. Experiment 1 is not touched.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { cpus, platform, release } from 'node:os'
import { makeEccentricPopulation, makePopulation, type MixedObject } from '../src/utils/screening/population.ts'
import { compareEvents, linearisationPad, METHODS_V2, screen, type AnyMethodId } from '../src/utils/screening/screen.ts'
import { OPTIONS, SIZES } from './config.ts'
import { textSha256 } from './hash.ts'
import { ci95, geomeanCi95, mean, median } from './stats.ts'

export const CATALOGUES = ['circular', 'eccentric'] as const
type CatalogueId = (typeof CATALOGUES)[number]
const SEEDS_V2 = Array.from({ length: 25 }, (_, k) => 3001 + k)
const SCALING_SEED_V2 = 4001
const SCALING_SIZES_V2 = [1000, 2000, 4000, 8000, 16000]

function build(kind: CatalogueId, n: number, seed: number): MixedObject[] {
  return kind === 'circular' ? makePopulation(n, seed) : makeEccentricPopulation(n, seed)
}

const withPad = (pop: MixedObject[]) => ({ ...OPTIONS, shellPad: linearisationPad(pop, OPTIONS.step) })

interface Run {
  catalogue: CatalogueId
  n: number
  seed: number
  method: AnyMethodId
  ms: number
  pairChecks: number
  prefilterChecks: number
  events: number
  recall: number
  precision: number
}

function timed<T>(fn: () => T): { value: T; ms: number } {
  const t0 = performance.now()
  const value = fn()
  return { value, ms: performance.now() - t0 }
}

// Warm-up so the first timed run does not pay for JIT compilation (both orbit types).
for (const kind of CATALOGUES) {
  const pop = build(kind, 300, 1)
  for (const m of METHODS_V2) screen(m, pop, withPad(pop))
}

const runs: Run[] = []
let done = 0
const total = CATALOGUES.length * SIZES.length * SEEDS_V2.length
for (const catalogue of CATALOGUES) {
  for (const n of SIZES) {
    for (const seed of SEEDS_V2) {
      const pop = build(catalogue, n, seed)
      const options = withPad(pop)
      const order = METHODS_V2.map((_, k) => METHODS_V2[(k + seed) % METHODS_V2.length])
      const results = new Map<AnyMethodId, { r: ReturnType<typeof screen>; ms: number }>()
      for (const m of order) {
        const { value, ms } = timed(() => screen(m, pop, options))
        results.set(m, { r: value, ms })
      }
      const reference = results.get('brute')!.r.events
      for (const m of METHODS_V2) {
        const { r, ms } = results.get(m)!
        const cmp = compareEvents(reference, r.events)
        runs.push({ catalogue, n, seed, method: m, ms, pairChecks: r.pairChecks, prefilterChecks: r.prefilterChecks, events: r.events.length, recall: cmp.recall, precision: cmp.precision })
      }
      done++
      process.stdout.write(`\r${done}/${total} scenarios`)
    }
  }
}
process.stdout.write('\n')

const pick = (catalogue: CatalogueId, n: number, m: AnyMethodId) => runs.filter((r) => r.catalogue === catalogue && r.n === n && r.method === m)

const summary = CATALOGUES.flatMap((catalogue) =>
  SIZES.map((n) => {
    const brute = pick(catalogue, n, 'brute')
    const grid = pick(catalogue, n, 'grid')
    const typed = pick(catalogue, n, 'gridTyped')
    const sweep = pick(catalogue, n, 'sweep')
    const methods = Object.fromEntries(
      METHODS_V2.map((m) => {
        const rs = pick(catalogue, n, m)
        return [
          m,
          {
            msMean: ci95(rs.map((r) => r.ms)),
            msMedian: median(rs.map((r) => r.ms)),
            pairChecksMean: mean(rs.map((r) => r.pairChecks + r.prefilterChecks)),
            checkReduction: ci95(rs.map((r, k) => 1 - (r.pairChecks + r.prefilterChecks) / brute[k].pairChecks)),
            speedup: geomeanCi95(rs.map((r, k) => brute[k].ms / r.ms)),
            minRecall: Math.min(...rs.map((r) => r.recall)),
            minPrecision: Math.min(...rs.map((r) => r.precision)),
          },
        ]
      }),
    )
    return {
      catalogue,
      n,
      events: ci95(brute.map((r) => r.events)),
      methods,
      gridOverTyped: geomeanCi95(grid.map((r, k) => r.ms / typed[k].ms)),
      sweepOverTyped: geomeanCi95(sweep.map((r, k) => r.ms / typed[k].ms)),
    }
  }),
)

// The decision rules of PREREGISTRATION_V2.md, applied mechanically.
const at = (catalogue: CatalogueId, n: number) => summary.find((s) => s.catalogue === catalogue && s.n === n)!
const verdicts = {
  H5: runs.every((r) => r.recall === 1 && r.precision === 1),
  H6: at('circular', 250).methods.gridTyped.speedup.low > 1,
  H7: SIZES.every((n) => at('circular', n).gridOverTyped.low > 1.3),
  H8: at('circular', 2000).sweepOverTyped.low > 1,
  H9: SIZES.every((n) => at('eccentric', n).methods.apogee.checkReduction.mean < at('circular', n).methods.apogee.checkReduction.mean),
  H10: SIZES.filter((n) => n >= 1000).every((n) => at('eccentric', n).methods.gridTyped.checkReduction.mean >= 0.99),
}

// Exploratory scaling sweep on eccentric catalogues, without brute force.
const scaling = SCALING_SIZES_V2.map((n) => {
  const pop = makeEccentricPopulation(n, SCALING_SEED_V2)
  const options = withPad(pop)
  const results = (['apogee', 'grid', 'gridTyped', 'sweep'] as const).map((m) => ({ m, ...timed(() => screen(m, pop, options)) }))
  const reference = results.find((x) => x.m === 'gridTyped')!.value.events
  const agree = results.every((x) => {
    const c = compareEvents(reference, x.value.events)
    return c.recall === 1 && c.precision === 1
  })
  const row = Object.fromEntries(results.map((x) => [x.m, { ms: x.ms, checks: x.value.pairChecks + x.value.prefilterChecks }]))
  process.stdout.write(`scaling n=${n}: ${results.map((x) => `${x.m} ${x.ms.toFixed(0)} ms`).join(', ')}\n`)
  return { n, ...row, events: reference.length, agree }
})

const out = {
  createdAt: new Date().toISOString(),
  machine: { platform: platform(), release: release(), cpu: cpus()[0]?.model ?? 'unknown', node: process.version },
  preregistrationSha256: textSha256(new URL('./PREREGISTRATION_V2.md', import.meta.url)),
  design: { catalogues: CATALOGUES, sizes: SIZES, seeds: SEEDS_V2, options: OPTIONS, scenarios: total },
  verdicts,
  summary,
  scaling,
  runs,
}
mkdirSync(new URL('./results/', import.meta.url), { recursive: true })
writeFileSync(new URL('./results/benchmark_v2.json', import.meta.url), JSON.stringify(out, null, 2))
// The website reads this smaller copy, without the 1,000 individual runs.
const { runs: allRuns, ...rest } = out
writeFileSync(new URL('./results/benchmark_v2_summary.json', import.meta.url), JSON.stringify({ ...rest, runCount: allRuns.length }, null, 2))

for (const s of summary) {
  const d = s.methods.gridTyped
  console.log(
    `${s.catalogue.padEnd(9)} n=${String(s.n).padEnd(4)} D ${d.speedup.mean.toFixed(2)}× [${d.speedup.low.toFixed(2)}, ${d.speedup.high.toFixed(2)}] ` +
      `C ${s.methods.grid.speedup.mean.toFixed(2)}× E ${s.methods.sweep.speedup.mean.toFixed(2)}× B+ ${s.methods.apogee.speedup.mean.toFixed(2)}× (−${(s.methods.apogee.checkReduction.mean * 100).toFixed(1)} %) ` +
      `C/D ${s.gridOverTyped.mean.toFixed(2)} [${s.gridOverTyped.low.toFixed(2)}] E/D ${s.sweepOverTyped.mean.toFixed(2)} [${s.sweepOverTyped.low.toFixed(2)}] D −${(d.checkReduction.mean * 100).toFixed(2)} %`,
  )
}
console.log('verdicts', verdicts)

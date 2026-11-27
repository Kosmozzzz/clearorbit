/**
 * Experiment 3, pre-registered in PREREGISTRATION_V3.md: the five methods on real orbits (CelesTrak snapshot, SGP4).
 * Run with `npm run benchmark:v3`. Experiments 1 and 2 are not touched.
 */
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { cpus, platform, release } from 'node:os'
import { mulberry32 } from '../src/utils/screening/random.ts'
import type { SampledOrbit } from '../src/utils/screening/orbit.ts'
import { compareEvents, linearisationPad, METHODS_V2, screen, type AnyMethodId, type Conjunction } from '../src/utils/screening/screen.ts'
import { OPTIONS, SIZES } from './config.ts'
import { textSha256 } from './hash.ts'
import { ci95, geomeanCi95, mean, median } from './stats.ts'
import { parseTle, satrecOf, tabulate } from './tle.ts'

const SEEDS_V3 = Array.from({ length: 25 }, (_, k) => 5001 + k)
const FILE = new URL('./data/celestrak_active.tle', import.meta.url)
const preregistrationSha256 = textSha256(new URL('./PREREGISTRATION_V3.md', import.meta.url))

const text = readFileSync(FILE, 'utf8')
const records = parseTle(text)
const unique = [...new Map(records.map((r) => [r.catalog, r])).values()]
const low = unique.filter((r) => r.apogeeAlt < 2000)
const start = Math.ceil(records.reduce((m, r) => Math.max(m, r.epoch), 0) / 60_000) * 60_000

const satrecs = low.map(satrecOf)
const t0 = performance.now()
const tables = satrecs.map((s, i) => tabulate(s, start, OPTIONS.window, OPTIONS.step, i))
const sgp4Ms = performance.now() - t0
const usable = tables.filter((t): t is SampledOrbit => t !== null)
const samplesPerObject = usable[0].states.length / 6
const data = {
  source: 'https://celestrak.org/NORAD/elements/gp.php?GROUP=active&FORMAT=tle',
  /** Of the text with LF line endings, so it is the same on every system. */
  fileSha256: createHash('sha256').update(text.replace(/\r\n/g, '\n')).digest('hex'),
  records: records.length,
  unique: unique.length,
  lowEarthOrbit: low.length,
  usable: usable.length,
  windowStart: new Date(start).toISOString(),
  medianEpochAgeHours: median(low.map((r) => (start - r.epoch) / 3_600_000)),
  sgp4Ms,
  sgp4NsPerState: (sgp4Ms * 1e6) / (usable.length * samplesPerObject),
}
console.log(data)

const renumber = (list: SampledOrbit[]) => list.map((o, id) => ({ ...o, id }))
const withPad = (pop: SampledOrbit[]) => ({ ...OPTIONS, shellPad: linearisationPad(pop, OPTIONS.step) })

/** A random subset without repetition (partial Fisher–Yates shuffle). */
function subset(n: number, seed: number): SampledOrbit[] {
  const rand = mulberry32(seed)
  const index = usable.map((_, i) => i)
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(rand() * (index.length - i))
    ;[index[i], index[j]] = [index[j], index[i]]
  }
  return renumber(index.slice(0, n).map((i) => usable[i]))
}

function timed<T>(fn: () => T): { value: T; ms: number } {
  const begin = performance.now()
  const value = fn()
  return { value, ms: performance.now() - begin }
}

const warm = subset(300, 1)
for (const m of METHODS_V2) screen(m, warm, withPad(warm))

const runs: { n: number; seed: number; method: AnyMethodId; ms: number; pairChecks: number; events: number; recall: number; precision: number }[] = []
for (const n of SIZES) {
  for (const seed of SEEDS_V3) {
    const pop = subset(n, seed)
    const options = withPad(pop)
    const results = new Map(
      METHODS_V2.map((_, k) => METHODS_V2[(k + seed) % METHODS_V2.length]).map((m) => [m, timed(() => screen(m, pop, options))]),
    )
    const reference = results.get('brute')!.value.events
    for (const m of METHODS_V2) {
      const { value, ms } = results.get(m)!
      const cmp = compareEvents(reference, value.events)
      runs.push({ n, seed, method: m, ms, pairChecks: value.pairChecks, events: value.events.length, recall: cmp.recall, precision: cmp.precision })
    }
    process.stdout.write(`\rN = ${n}, seed ${seed}   `)
  }
}
process.stdout.write('\n')

const pick = (n: number, m: AnyMethodId) => runs.filter((r) => r.n === n && r.method === m)
const summary = SIZES.map((n) => {
  const brute = pick(n, 'brute')
  const methods = Object.fromEntries(
    METHODS_V2.map((m) => {
      const rs = pick(n, m)
      return [
        m,
        {
          msMedian: median(rs.map((r) => r.ms)),
          pairChecksMean: mean(rs.map((r) => r.pairChecks)),
          checkReduction: ci95(rs.map((r, i) => 1 - r.pairChecks / brute[i].pairChecks)),
          speedup: geomeanCi95(rs.map((r, i) => brute[i].ms / r.ms)),
          minRecall: Math.min(...rs.map((r) => r.recall)),
          minPrecision: Math.min(...rs.map((r) => r.precision)),
        },
      ]
    }),
  ) as Record<AnyMethodId, { msMedian: number; pairChecksMean: number; checkReduction: ReturnType<typeof ci95>; speedup: ReturnType<typeof ci95>; minRecall: number; minPrecision: number }>
  const typed = pick(n, 'gridTyped')
  return { n, events: ci95(brute.map((r) => r.events)), methods, sweepOverTyped: geomeanCi95(pick(n, 'sweep').map((r, i) => r.ms / typed[i].ms)) }
})

const at2000 = summary.find((s) => s.n === 2000)!
const verdicts = {
  H11: runs.every((r) => r.recall === 1 && r.precision === 1),
  H12: at2000.methods.gridTyped.checkReduction.mean >= 0.99,
  H13: at2000.methods.gridTyped.speedup.low > 4,
  H14: summary.every((s) => s.methods.apogee.checkReduction.mean < 0.9),
  H15: at2000.sweepOverTyped.low > 1,
}

// Exploratory: the whole low-Earth-orbit snapshot, one run each (brute force first, as the reference).
const whole = renumber(usable)
const wholeOptions = withPad(whole)
const full: Record<string, { ms: number; pairChecks: number; events: number; missed: number; extra: number }> = {}
let reference: Conjunction[] = []
for (const m of METHODS_V2) {
  console.log('whole snapshot:', m)
  const { value, ms } = timed(() => screen(m, whole, wholeOptions))
  if (m === 'brute') reference = value.events
  const cmp = compareEvents(reference, value.events)
  full[m] = { ms, pairChecks: value.pairChecks, events: value.events.length, missed: cmp.missed, extra: cmp.extra }
  console.log(full[m])
}

// How much of the whole-snapshot result comes from objects flying together (relative speed below 10 m/s)?
const together = reference.filter((c) => {
  const a = whole[c.a].states
  const b = whole[c.b].states
  const k = Math.min(Math.floor(c.tca / OPTIONS.step), samplesPerObject - 1) * 6
  return Math.hypot(a[k + 3] - b[k + 3], a[k + 4] - b[k + 4], a[k + 5] - b[k + 5]) < 0.01
})
const nameOf = (id: number) => low[usable[id].id].name

const out = {
  createdAt: new Date().toISOString(),
  machine: { platform: platform(), release: release(), cpu: cpus()[0].model, node: process.version },
  preregistrationSha256,
  data,
  design: { sizes: SIZES, seeds: SEEDS_V3, options: OPTIONS, scenarios: SIZES.length * SEEDS_V3.length },
  verdicts,
  summary,
  full: { n: whole.length, methods: full, eventsFlyingTogether: together.length, exampleNames: together.slice(0, 3).map((c) => [nameOf(c.a), nameOf(c.b)]) },
}
writeFileSync(new URL('./results/benchmark_v3.json', import.meta.url), JSON.stringify({ ...out, runs }, null, 1))
writeFileSync(new URL('./results/benchmark_v3_summary.json', import.meta.url), JSON.stringify({ ...out, runCount: runs.length }, null, 1))
console.log(JSON.stringify({ verdicts, summary, full: out.full }))

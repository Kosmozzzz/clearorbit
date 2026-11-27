// Figures and tables of the MoldSEF documents, drawn as SVG/HTML from the raw benchmark results.
// Used by build.mjs; no figure contains a number typed by hand.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
export const root = path.resolve(here, '../..')
const load = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'))

export const v1 = load('research/results/benchmark.json')
export const v2 = load('research/results/benchmark_v2_summary.json')
export const v3 = load('research/results/benchmark_v3_summary.json')
const { confusion } = await import(pathToFileURL(path.join(root, 'research/confusion.ts')).href)
export const confusionByExperiment = [
  ['1 (circular)', 'research/results/benchmark.json'],
  ['2 (circular and elliptical)', 'research/results/benchmark_v2.json'],
  ['3 (real orbits)', 'research/results/benchmark_v3.json'],
].map(([name, file]) => ({ name, rows: confusion(load(file).runs) }))
const econ = await import(pathToFileURL(path.join(root, 'src/utils/economics.ts')).href)

const big = v1.summary.find((s) => s.n === 2000)
/** Same definition as the Research page and the poster. */
export const nsPerCheck = (big.methods.brute.msMedian * 1e6) / big.methods.brute.pairChecksMean
export const costs = econ.CATALOGUE_SIZES.map((n) => econ.screeningCost(n, nsPerCheck, v1.scaling))
export const gridExp = econ.gridExponent(v1.scaling)

const f = (x, d = 0) => x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
const money = (x) => f(x < 100 ? Math.round(x) : Number(x.toPrecision(3)))

const COL = { brute: '#7d8295', apogee: '#6d4aff', grid: '#e8600f', gridTyped: '#a4161a', sweep: '#0a7f9f' }
const NAME = { brute: 'A brute force', apogee: 'B apogee–perigee filter', grid: 'C hash grid', gridTyped: 'D typed-array grid', sweep: 'E sweep and prune' }

const svg = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block;font-family:'Times New Roman',serif">${body}</svg>`
const text = (x, y, s, { size = 13, anchor = 'middle', fill = '#111', weight = 400 } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="${fill}" font-weight="${weight}">${s}</text>`
const line = (x1, y1, x2, y2, stroke = '#d5d7e0', width = 1, dash = '') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`
const legend = (items, x, y, gap) =>
  items.map((m, i) => `<rect x="${x + i * gap}" y="${y - 9}" width="11" height="11" fill="${COL[m]}"/>` + text(x + i * gap + 16, y + 1, NAME[m], { anchor: 'start', size: 12.5 })).join('')

/** Figure 1: experiment 1, speed-up of B and C over brute force with 95 % confidence intervals. */
export function figSpeedupV1() {
  const W = 720, H = 205, L = 40, R = 10, T = 28, B = 24, max = 7
  const y = (v) => T + (H - T - B) * (1 - v / max)
  let g = legend(['apogee', 'grid'], L + 6, 11, 190)
  for (let v = 0; v <= max; v++) g += line(L, y(v), W - R, y(v)) + text(L - 7, y(v) + 4, `${v}×`, { anchor: 'end', size: 12 })
  g += line(L, y(1), W - R, y(1), '#555', 1.2) + line(L, y(4), W - R, y(4), '#c0261c', 1.5, '6 4')
  g += text(L + 8, y(4) - 5, 'H2 threshold: 4× at N = 2,000', { anchor: 'start', size: 12, fill: '#c0261c' })
  const gw = (W - L - R) / v1.summary.length
  v1.summary.forEach((s, i) => {
    const cx = L + gw * i + gw / 2
    ;[['apogee', -1], ['grid', 1]].forEach(([m, side]) => {
      const sp = s.methods[m].speedup
      const bw = 48, x = cx + (side < 0 ? -bw - 3 : 3), mid = x + bw / 2
      g += `<rect x="${x}" y="${y(sp.mean)}" width="${bw}" height="${y(0) - y(sp.mean)}" fill="${COL[m]}"/>`
      g += line(mid, y(sp.high), mid, y(sp.low), '#000', 1.4) + line(mid - 5, y(sp.high), mid + 5, y(sp.high), '#000', 1.4) + line(mid - 5, y(sp.low), mid + 5, y(sp.low), '#000', 1.4)
      g += `<text x="${mid}" y="${y(sp.high) - 5}" font-size="12.5" text-anchor="middle" font-weight="700" style="paint-order:stroke;stroke:#fff;stroke-width:4px">${sp.mean.toFixed(2)}×</text>`
    })
    g += text(cx, H - 7, `N = ${f(s.n)}`)
  })
  return svg(W, H, g)
}

/** Figure 2: experiment 2, speed-up of B, C, D and E on circular and elliptical catalogues. */
export function figSpeedupV2() {
  const W = 720, H = 215, T = 40, B = 24, max = 15
  const methods = ['apogee', 'grid', 'gridTyped', 'sweep']
  const y = (v) => T + (H - T - B) * (1 - v / max)
  let g = legend(methods, 40, 11, 168)
  ;[['circular', 36, 'Circular orbits'], ['eccentric', 396, 'Circular + elliptical debris']].forEach(([cat, x0, title]) => {
    const w = 314
    g += text(x0 + w / 2, 30, title, { weight: 700 })
    for (let v = 0; v <= max; v += 3) g += line(x0, y(v), x0 + w, y(v)) + text(x0 - 6, y(v) + 4, `${v}×`, { anchor: 'end', size: 12 })
    g += line(x0, y(1), x0 + w, y(1), '#555', 1.2)
    const rows = v2.summary.filter((s) => s.catalogue === cat)
    const gw = w / rows.length
    rows.forEach((s, i) => {
      const gx = x0 + gw * i + (gw - 4 * 15) / 2
      methods.forEach((m, k) => {
        const sp = s.methods[m].speedup
        const x = gx + k * 15
        g += `<rect x="${x}" y="${y(sp.mean)}" width="13" height="${y(0) - y(sp.mean)}" fill="${COL[m]}"/>`
        g += line(x + 6.5, y(sp.high), x + 6.5, y(sp.low), '#000', 1.2)
        if (s.n === 2000) g += `<text transform="translate(${x + 11} ${y(sp.high) - 4}) rotate(-90)" font-size="11.5" font-weight="700">${sp.mean.toFixed(1)}×</text>`
      })
      g += text(x0 + gw * i + gw / 2, H - 7, f(s.n), { size: 12.5 })
    })
  })
  return svg(W, H, g)
}

function logPanel(x0, w, H, T, B, lo, hi, tick) {
  const ly = (v) => T + (H - T - B) * (1 - (Math.log10(v) - lo) / (hi - lo))
  let g = ''
  for (let e = lo; e <= hi; e++) g += line(x0, ly(10 ** e), x0 + w, ly(10 ** e)) + text(x0 - 6, ly(10 ** e) + 4, tick(e), { anchor: 'end', size: 12 })
  return { ly, g }
}

/** Figure 3: (a) exploratory scaling to 16,000 objects; (b) yearly cloud cost of a 7-day screening. */
export function figScalingAndCost() {
  const W = 720, H = 225, T = 34, B = 36
  let g = ''
  // (a) time per window
  {
    const x0 = 46, w = 300
    g += text(x0 + w / 2, 12, '(a) Time per 90-min window, s (log–log)', { weight: 700 })
    const { ly, g: grid } = logPanel(x0, w, H, T, B, -2, 3, (e) => (e >= 0 ? f(10 ** e) : String(10 ** e)))
    g += grid
    const sc = v2.scaling
    const lx = (n) => x0 + 12 + (w - 24) * (Math.log2(n) - Math.log2(sc[0].n)) / (Math.log2(sc[sc.length - 1].n) - Math.log2(sc[0].n))
    sc.forEach((s) => (g += text(lx(s.n), H - B + 15, `${s.n / 1000}k`, { size: 12 })))
    const brute = sc.map((s) => (econ.bruteChecks(s.n) * nsPerCheck) / 1e9)
    const series = [['brute', brute, '7 4'], ...['apogee', 'sweep', 'grid', 'gridTyped'].map((m) => [m, sc.map((s) => s[m].ms / 1000), m === 'grid' ? '4 3' : ''])]
    for (const [m, vals, dash] of series) {
      g += `<polyline points="${vals.map((v, i) => `${lx(sc[i].n)},${ly(v)}`).join(' ')}" fill="none" stroke="${COL[m]}" stroke-width="2.4" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`
      vals.forEach((v, i) => (g += `<circle cx="${lx(sc[i].n)}" cy="${ly(v)}" r="2.8" fill="${COL[m]}"/>`))
    }
    const key = [['brute', 'A (estimate)'], ['apogee', 'B'], ['sweep', 'E'], ['grid', 'C'], ['gridTyped', 'D']]
    key.forEach(([m, label], i) => {
      const kx = x0 + [0, 95, 135, 175, 215][i] + 8
      g += line(kx, 25, kx + 14, 25, COL[m], 3) + text(kx + 18, 29, label, { anchor: 'start', size: 12 })
    })
    g += text(x0 + w / 2, H - 4, 'objects in the catalogue', { size: 12 })
  }
  // (b) cost per year
  {
    const x0 = 428, w = 284
    g += text(x0 + w / 2, 12, '(b) Cloud cost per year, USD (log scale)', { weight: 700 })
    const { ly, g: grid } = logPanel(x0, w, H, T, B, 1, 7, (e) => (e >= 6 ? `${10 ** (e - 6)}M` : e >= 3 ? `${10 ** (e - 3)}k` : String(10 ** e)))
    g += grid
    const gw = w / costs.length
    costs.forEach((c, i) => {
      const cx = x0 + gw * i + gw / 2
      ;[['brute', c.bruteUsdPerYear, -34], ['grid', c.gridUsdPerYear, 3]].forEach(([m, v, dx]) => {
        g += `<rect x="${cx + dx}" y="${ly(v)}" width="31" height="${ly(10) - ly(v)}" fill="${COL[m]}"/>`
        g += text(cx + dx + 15.5, ly(v) - 4, money(v), { size: 11.5, weight: 700 })
      })
      g += text(cx, H - B + 15, `N = ${f(c.n)}`, { size: 12 })
    })
    g += `<rect x="${x0 + 40}" y="19" width="11" height="11" fill="${COL.brute}"/>` + text(x0 + 56, 29, 'A brute force', { anchor: 'start', size: 12 })
    g += `<rect x="${x0 + 160}" y="19" width="11" height="11" fill="${COL.grid}"/>` + text(x0 + 176, 29, 'C hash grid', { anchor: 'start', size: 12 })
  }
  return svg(W, H, g)
}

export function tableCosts() {
  const hours = (h) => (h < 100 ? h.toFixed(1) : f(Number(h.toPrecision(3))))
  const rows = costs
    .map((c) => `<tr><td>${f(c.n)}</td><td>${hours(c.bruteHoursPerDay)}</td><td>${money(c.bruteUsdPerYear)}</td><td>${hours(c.gridHoursPerDay)}</td><td>${money(c.gridUsdPerYear)}</td><td><b>${(c.saved * 100).toFixed(1)} %</b></td></tr>`)
    .join('')
  return `<table><thead><tr><th>Objects</th><th>Brute force, CPU-h/day</th><th>Brute force, USD/year</th><th>Grid, CPU-h/day</th><th>Grid, USD/year</th><th>Saved</th></tr></thead><tbody>${rows}</tbody></table>`
}

export function tableV3() {
  const sp = (x) => `${x.mean.toFixed(2)}× [${x.low.toFixed(2)}–${x.high.toFixed(2)}]`
  const rows = v3.summary
    .map((s) => `<tr><td>${f(s.n)}</td><td>${(s.methods.apogee.checkReduction.mean * 100).toFixed(1)} %</td><td>${sp(s.methods.apogee.speedup)}</td><td>${sp(s.methods.grid.speedup)}</td><td>${sp(s.methods.gridTyped.speedup)}</td><td>${sp(s.methods.sweep.speedup)}</td></tr>`)
    .join('')
  return `<table class="tight" style="font-size:9.5pt"><thead><tr><th>Objects</th><th>B+: checks removed</th><th>B+</th><th>C</th><th>D</th><th>E</th></tr></thead><tbody>${rows}</tbody></table>`
}

export function tableFull() {
  const rows = Object.entries(v3.full.methods)
    .map(([m, x]) => `<tr><td>${NAME[m]}</td><td>${f(x.pairChecks)}</td><td>${f(x.ms / 1000, 1)}</td><td>${f(x.events)}</td><td>${x.missed} / ${x.extra}</td></tr>`)
    .join('')
  return `<table><thead><tr><th>Method</th><th>Pair checks</th><th>Screening, s</th><th>Pairs found</th><th>Missed / extra</th></tr></thead><tbody>${rows}</tbody></table>`
}

export function tableCostsSgp4() {
  const rows = costs
    .map((c) => {
      const x = econ.withPropagation(c, v3.data.sgp4NsPerState)
      return `<tr><td>${f(x.n)}</td><td>${money(x.bruteUsdPerYear)}</td><td>${money(x.gridUsdPerYear)}</td><td><b>${(x.saved * 100).toFixed(1)} %</b></td></tr>`
    })
    .join('')
  return `<table><thead><tr><th>Objects</th><th>Brute force + SGP4, USD/year</th><th>Grid + SGP4, USD/year</th><th>Saved</th></tr></thead><tbody>${rows}</tbody></table>`
}

export function tableConfusion() {
  const rows = confusionByExperiment
    .flatMap((x) =>
      x.rows.map((c) => `<tr><td>${x.name}</td><td>${c.method === 'apogee' && !x.name.startsWith('1') ? 'B+ filter with margin' : NAME[c.method]}</td><td>${f(c.scenarios)}</td><td>${f(c.tp)}</td><td>${f(c.fn)}</td><td>${f(c.fp)}</td><td>${f(c.tn)}</td></tr>`),
    )
    .join('')
  return `<table class="tight"><thead><tr><th>Experiment</th><th>Method</th><th>Scenarios</th><th>True positives</th><th>False negatives</th><th>False positives</th><th>True negatives</th></tr></thead><tbody>${rows}</tbody></table>`
}

export function tableV1() {
  const rows = v1.summary
    .map((s) => {
      const a = s.methods.apogee, c = s.methods.grid
      const sp = (x) => `${x.mean.toFixed(2)}× [${x.low.toFixed(2)}–${x.high.toFixed(2)}]`
      return `<tr><td>${f(s.n)}</td><td>${(a.checkReduction.mean * 100).toFixed(2)} %</td><td>${sp(a.speedup)}</td><td>${(c.checkReduction.mean * 100).toFixed(2)} %</td><td>${sp(c.speedup)}</td></tr>`
    })
    .join('')
  return `<table><thead><tr><th>Objects</th><th>B: checks removed</th><th>B: speed-up [95 % CI]</th><th>C: checks removed</th><th>C: speed-up [95 % CI]</th></tr></thead><tbody>${rows}</tbody></table>`
}

export function tableV2() {
  const sp = (x) => `${x.mean.toFixed(2)}×<br><span style="font-size:8.5pt">[${x.low.toFixed(2)}–${x.high.toFixed(2)}]</span>`
  const rows = v2.summary
    .map(
      (s) =>
        `<tr><td>${s.catalogue === 'circular' ? 'Circular' : 'Elliptical'}</td><td>${f(s.n)}</td><td>${(s.methods.apogee.checkReduction.mean * 100).toFixed(1)} %</td><td>${sp(s.methods.apogee.speedup)}</td><td>${sp(s.methods.grid.speedup)}</td><td>${sp(s.methods.gridTyped.speedup)}</td><td>${sp(s.methods.sweep.speedup)}</td></tr>`,
    )
    .join('')
  return `<table class="tight"><thead><tr><th>Catalogue</th><th>Objects</th><th>B+: checks removed</th><th>B+ speed-up</th><th>C speed-up</th><th>D speed-up</th><th>E speed-up</th></tr></thead><tbody>${rows}</tbody></table>`
}

export function tableScaling() {
  const rows = v2.scaling
    .map((s) => `<tr><td>${f(s.n)}</td><td>${f((econ.bruteChecks(s.n) * nsPerCheck) / 1e9, 1)}</td><td>${f(s.apogee.ms / 1000, 2)}</td><td>${f(s.grid.ms / 1000, 2)}</td><td>${f(s.gridTyped.ms / 1000, 2)}</td><td>${f(s.sweep.ms / 1000, 2)}</td><td>${f(s.events)}</td><td>${s.agree ? 'yes' : 'NO'}</td></tr>`)
    .join('')
  return `<table class="tight"><thead><tr><th>Objects</th><th>A (estimate), s</th><th>B+, s</th><th>C, s</th><th>D, s</th><th>E, s</th><th>Close approaches</th><th>Same events</th></tr></thead><tbody>${rows}</tbody></table>`
}

/** System architecture: everything runs on the visitor's device or the author's computer; there is no server. */
export function figArchitecture() {
  const W = 720, H = 250
  const box = (x, y, w, h, title, lines, stroke = '#333', fill = '#fff') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/>` +
    text(x + w / 2, y + 17, title, { weight: 700, size: 13 }) +
    lines.map((s, i) => text(x + w / 2, y + 34 + i * 15, s, { size: 12 })).join('')
  const arrow = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#333" stroke-width="1.4" marker-end="url(#arr)"/>`
  let g = '<defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#333"/></marker></defs>'
  g += `<rect x="4" y="4" width="712" height="150" rx="8" fill="#f4f6fb" stroke="#8890b0" stroke-dasharray="6 4"/>`
  g += text(14, 20, 'Visitor’s browser (static files served by Vercel; no server code, database or cookies)', { anchor: 'start', size: 12.5, weight: 700 })
  g += box(18, 34, 180, 104, 'React user interface', ['10 pages, EN / RO / RU', 'Canvas Earth and orbits', 'SVG charts'])
  g += box(268, 34, 190, 104, 'Web Worker', ['collision screener', 'methods A, B, C live', 'page never freezes'])
  g += box(528, 34, 174, 104, 'localStorage', ['settings, quiz score,', 'pledge', '(checked on load)'])
  g += arrow(198, 74, 266, 74) + arrow(268, 98, 200, 98)
  g += `<polyline points="108,34 108,27 615,27 615,33" fill="none" stroke="#333" stroke-width="1.4" marker-end="url(#arr)"/>`
  g += box(268, 176, 190, 68, 'Engine: src/utils (TypeScript)', ['orbits, screening A–E, deorbit,', 'removal, economics'], '#a4161a', '#fff5f2')
  g += box(18, 176, 180, 68, 'Automated tests (Vitest)', ['62 tests; methods must', 'agree with brute force'])
  g += box(528, 176, 174, 68, 'research/ (Node)', ['benchmark scripts → JSON', '→ site, poster, paper'])
  g += arrow(363, 176, 363, 140) + arrow(198, 210, 266, 210) + arrow(458, 210, 526, 210)
  return svg(W, H, g)
}

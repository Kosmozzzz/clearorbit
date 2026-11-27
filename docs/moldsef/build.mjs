// Builds the printable MoldSEF documents (PDF) from the Markdown files in this folder and the benchmark results.
// Run from the project root:  npm run docs:moldsef
// Needs Google Chrome (set CHROME to its path if it is not in the default Windows location).
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import * as fig from './figures.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const chrome = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'

// ---------- a small Markdown renderer for the subset these files use ----------
const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const inline = (s) =>
  escapeHtml(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/(^|[\s(„“"])\*([^*\s][^*]*)\*/g, '$1<i>$2</i>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')

const cells = (row) => row.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())

export function markdown(source, blocks = {}) {
  const lines = source.replace(/\r\n/g, '\n').split('\n')
  const out = []
  let i = 0
  const startsBlock = (l) => /^(#{1,4} |- |\d+\. |\||\{\{|> )/.test(l)
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) {
      i++
    } else if (/^\{\{\w+\}\}$/.test(line)) {
      const name = line.slice(2, -2)
      if (!(name in blocks)) throw new Error(`unknown block ${name}`)
      out.push(blocks[name])
      i++
    } else if (/^#{1,4} /.test(line)) {
      const level = line.indexOf(' ')
      out.push(`<h${level}>${inline(line.slice(level + 1))}</h${level}>`)
      i++
    } else if (line.startsWith('|')) {
      const rows = []
      while (i < lines.length && lines[i].startsWith('|')) rows.push(lines[i++])
      const [head, , ...body] = rows
      out.push(`<table><thead><tr>${cells(head).map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${cells(r).map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`)
    } else if (/^(- |\d+\. )/.test(line)) {
      const ordered = /^\d/.test(line)
      const marker = ordered ? /^\d+\. / : /^- /
      const items = []
      while (i < lines.length && marker.test(lines[i])) items.push(lines[i++].replace(marker, ''))
      const tag = ordered ? 'ol' : 'ul'
      out.push(`<${tag}>${items.map((t) => `<li>${inline(t)}</li>`).join('')}</${tag}>`)
    } else if (line.startsWith('> ')) {
      const quote = []
      while (i < lines.length && lines[i].startsWith('> ')) quote.push(lines[i++].slice(2))
      out.push(`<blockquote>${inline(quote.join(' '))}</blockquote>`)
    } else {
      // A paragraph; a line ending in "\" forces a line break.
      const para = [lines[i++]]
      while (i < lines.length && lines[i].trim() && !startsBlock(lines[i])) para.push(lines[i++])
      out.push(`<p>${para.map((l) => (l.endsWith('\\') ? inline(l.slice(0, -1)) + '<br>' : inline(l) + ' ')).join('')}</p>`)
    }
  }
  return out.join('\n')
}

// ---------- page styles ----------
const base = `
* { box-sizing: border-box; margin: 0; padding: 0 }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact }
body { font-family: 'Times New Roman', Times, serif; color: #000; font-size: 12pt }
a { color: #000; text-decoration: none }
code { font-family: 'Times New Roman', Times, serif }
table { width: 100%; border-collapse: collapse }
th, td { border: 0.6pt solid #555; padding: 2pt 4pt; text-align: left; vertical-align: top }
th { background: #eceef4 }
tr { break-inside: avoid }
`

const styles = {
  abstract: `@page { size: A4 portrait; margin: 18mm 18mm 16mm }
    body { line-height: 1.07 }
    p { text-align: justify; margin-bottom: 3.5pt; hyphens: auto }
    p:first-of-type { text-align: left }
    h2 { font-size: 12pt; margin: 6pt 0 3pt; break-after: avoid }
    ul { padding-left: 16pt; margin-bottom: 3pt } li { text-align: justify }`,
  paper: `@page { size: A4 portrait; margin: 20mm 20mm 20mm; @bottom-center { content: counter(page); font-family: 'Times New Roman'; font-size: 10pt } }
    body { line-height: 1.2 }
    h1 { font-size: 16pt; text-align: center; margin-bottom: 6pt }
    h2 { font-size: 13pt; margin: 11pt 0 5pt; break-after: avoid }
    h3 { font-size: 12pt; margin: 8pt 0 4pt; break-after: avoid }
    p { text-align: justify; margin-bottom: 5pt; hyphens: auto }
    ul, ol { padding-left: 18pt; margin-bottom: 5pt } li { margin-bottom: 1.5pt }
    table { margin: 3pt 0 8pt; font-size: 10.5pt } table.tight { font-size: 9.5pt }
    figure { break-inside: avoid; margin: 4pt 0 8pt } figcaption { font-size: 10.5pt; margin-top: 2pt }
    blockquote { margin: 4pt 14pt 7pt; font-style: italic }`,
  log: `@page { size: A4 landscape; margin: 12mm }
    body { font-size: 10pt; line-height: 1.18 }
    h1 { font-size: 14pt; margin-bottom: 5pt }
    h2 { font-size: 12pt; margin: 9pt 0 4pt }
    p { margin-bottom: 4pt }
    ul { padding-left: 16pt; margin-bottom: 4pt }
    table { font-size: 9.5pt; margin: 4pt 0; table-layout: fixed } td:first-child { font-weight: bold }
    th:nth-child(1) { width: 8% } th:nth-child(2) { width: 11% } th:nth-child(3) { width: 15% } th:nth-child(4) { width: 15% }
    th:nth-child(5) { width: 20% } th:nth-child(6) { width: 9% } th:nth-child(7) { width: 22% }`,
  annex: `@page { size: A4 portrait; margin: 11mm 13mm 9mm }
    body { line-height: 1.15 }
    h1 { font-size: 14pt; text-align: center }
    .who { text-align: center; font-size: 11pt; margin-bottom: 6pt }
    figure { margin-bottom: 4pt } figure svg { width: 88% !important; margin: 0 auto } figcaption { font-size: 10pt; margin-top: 1pt; text-align: justify }
    table { font-size: 10pt; margin-top: 2pt } th, td { text-align: right; padding: 1pt 3pt } th:first-child, td:first-child { text-align: left }`,
}

function figure(body, caption) {
  return `<figure>${body}<figcaption>${caption}</figcaption></figure>`
}

const captions = {
  fig1: '<b>Figure 1.</b> Experiment 1 (pre-registered, circular orbits, 25 catalogues per size, seeds 1001–1025): speed-up over brute force, geometric mean with 95 % confidence interval.',
  fig2: `<b>Figure 2.</b> Experiment 2 (pre-registered, new seeds 3001–3025, ${f2(fig.v2.runCount)} runs): speed-up over brute force on circular catalogues and on catalogues whose debris moves on ellipses. B is run with its safety margin. Values are printed for 2,000 objects.`,
  fig3: `<b>Figure 3.</b> (a) Exploratory sweep, one elliptical catalogue per size (seed 4001); brute force is estimated from ${fig.nsPerCheck.toFixed(2)} ns per check. (b) Yearly cloud cost of screening 7 days ahead, 3 times a day, at USD 0.05 per CPU-hour. Grid values above 16,000 objects are extrapolated (exponent ${fig.gridExp.toFixed(3)}).`,
}
function f2(x) {
  return x.toLocaleString('en-US')
}

const blocks = {
  fig1: figure(fig.figSpeedupV1(), captions.fig1),
  fig2: figure(fig.figSpeedupV2(), captions.fig2),
  fig3: figure(fig.figScalingAndCost(), captions.fig3),
  figArch: figure(fig.figArchitecture(), '<b>Figure 4.</b> System architecture. One TypeScript engine is used by the screener, the planners, the tests and the benchmark scripts.'),
  tableCosts: fig.tableCosts(),
  tableV1: fig.tableV1(),
  tableV2: fig.tableV2(),
  tableScaling: fig.tableScaling(),
  tableConfusion: fig.tableConfusion(),
  tableV3: fig.tableV3(),
  tableFull: fig.tableFull(),
  tableCostsSgp4: fig.tableCostsSgp4(),
  sha3: `<p>SHA-256 stored with the results of experiment 3: <code>${fig.v3.preregistrationSha256}</code> (run of ${fig.v3.createdAt.slice(0, 10)}).</p>`,
  sha1: `<p>SHA-256 stored with the results of experiment 1: <code>${fig.v1.preregistrationSha256}</code> (run of ${fig.v1.createdAt.slice(0, 10)}).</p>`,
  sha2: `<p>SHA-256 stored with the results of experiment 2: <code>${fig.v2.preregistrationSha256}</code> (run of ${fig.v2.createdAt.slice(0, 10)}).</p>`,
}

const annexBody = `
<h1>ClearOrbit — Visual Annex</h1>
<p class="who">Cosmin MARANDICI · Grade 12 · Liceul Teoretic „Orizont”, filiala Durlești · III. Information Technology</p>
${blocks.fig1}
${blocks.fig2}
${blocks.fig3}
<p style="font-size:10.5pt"><b>Table 1.</b> Compute needed for a 7-day screening (112 windows of 90 min) repeated 3 times a day. Two-body motion only, so a lower bound.</p>
${blocks.tableCosts}
<p style="font-size:10.5pt;margin-top:6pt"><b>Table 2.</b> Experiment 3, real orbits (CelesTrak snapshot, SGP4), 25 random subsets per size: speed-up over brute force.</p>
${blocks.tableV3}`

// ---------- render and print ----------
function print(name, title, style, body, { maxPages, maxBytes } = {}) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'clearorbit-doc-'))
  const htmlFile = path.join(tmp, `${name}.html`)
  const pdfFile = path.join(here, `${name}.pdf`)
  fs.writeFileSync(htmlFile, `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title><style>${base}${style}</style></head><body>${body}</body></html>`)
  fs.rmSync(pdfFile, { force: true })
  execFileSync(chrome, ['--headless=new', '--no-pdf-header-footer', `--print-to-pdf=${pdfFile}`, pathToFileURL(htmlFile).href], { stdio: 'ignore' })
  // Set KEEP_HTML to a folder to also keep the web version of each page, for checking the layout.
  if (process.env.KEEP_HTML) fs.copyFileSync(htmlFile, path.join(process.env.KEEP_HTML, `${name}.html`))
  fs.rmSync(tmp, { recursive: true, force: true })
  const pdf = fs.readFileSync(pdfFile)
  const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page(?![s])/g) ?? []).length
  const problems = []
  if (maxPages && pages > maxPages) problems.push(`more than ${maxPages} pages`)
  if (maxBytes && pdf.length >= maxBytes) problems.push('1 MB or larger')
  console.log(`${name}.pdf: ${pages} page(s), ${(pdf.length / 1024).toFixed(0)} KB${problems.length ? '  <-- ' + problems.join(', ') : ''}`)
  if (problems.length) process.exitCode = 1
}

const doc = (file) => markdown(fs.readFileSync(path.join(here, file), 'utf8'), blocks)
const MB = 1024 * 1024

print('ClearOrbit_Abstract', 'ClearOrbit — abstract', styles.abstract, doc('abstract.md'), { maxPages: 2, maxBytes: MB })
print('ClearOrbit_Visual_Annex', 'ClearOrbit — visual annex', styles.annex, annexBody, { maxPages: 1, maxBytes: MB })
print('ClearOrbit_Research_Paper', 'ClearOrbit — research paper', styles.paper, doc('full-paper.md'))
print('ClearOrbit_Research_Plan', 'ClearOrbit — research plan', styles.paper, doc('research-plan.md'))
print('ClearOrbit_Logbook', 'ClearOrbit — laboratory logbook', styles.log, doc('logbook.md'))

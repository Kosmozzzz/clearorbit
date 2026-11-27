/** Experiment 3: reads a CelesTrak TLE snapshot and tabulates SGP4 states for the screening methods. */
import { propagate as sgp4Propagate, twoline2satrec, type SatRec } from 'satellite.js'
import { MU, R_EARTH, type SampledOrbit } from '../src/utils/screening/orbit.ts'

export interface TleRecord {
  name: string
  catalog: string
  line1: string
  line2: string
  /** Epoch of the elements, ms since 1970 (UTC). */
  epoch: number
  /** Apogee altitude from the mean elements, km. */
  apogeeAlt: number
}

export function parseTle(text: string): TleRecord[] {
  const lines = text.split(/\r?\n/).filter((l) => l.trim())
  const out: TleRecord[] = []
  for (let i = 0; i + 2 < lines.length; i += 3) {
    const [name, line1, line2] = [lines[i].trim(), lines[i + 1], lines[i + 2]]
    if (!line1.startsWith('1 ') || !line2.startsWith('2 ')) throw new Error(`not a three-line record at line ${i + 1}`)
    const yy = Number(line1.slice(18, 20))
    const day = Number(line1.slice(20, 32))
    const epoch = Date.UTC(yy < 57 ? 2000 + yy : 1900 + yy, 0, 1) + (day - 1) * 86_400_000
    const e = Number(`0.${line2.slice(26, 33).trim()}`)
    const n = (Number(line2.slice(52, 63)) * 2 * Math.PI) / 86400
    const a = Math.cbrt(MU / (n * n))
    out.push({ name, catalog: line1.slice(2, 7), line1, line2, epoch, apogeeAlt: a * (1 + e) - R_EARTH })
  }
  return out
}

/**
 * SGP4 states every `step` s from `start` to `start + window` inclusive. Returns null when SGP4 cannot propagate the
 * object over the whole window (for example, because it has decayed).
 */
export function tabulate(satrec: SatRec, start: number, window: number, step: number, id: number): SampledOrbit | null {
  const samples = Math.floor(window / step) + 1
  const states = new Float64Array(samples * 6)
  let rMin = Infinity
  let rMax = 0
  let vMax = 0
  for (let k = 0; k < samples; k++) {
    const pv = sgp4Propagate(satrec, new Date(start + k * step * 1000))
    if (!pv || !pv.position || !pv.velocity || typeof pv.position !== 'object' || typeof pv.velocity !== 'object') return null
    const { position: r, velocity: v } = pv
    const radius = Math.hypot(r.x, r.y, r.z)
    const speed = Math.hypot(v.x, v.y, v.z)
    if (!Number.isFinite(radius) || !Number.isFinite(speed) || radius < R_EARTH) return null
    states.set([r.x, r.y, r.z, v.x, v.y, v.z], k * 6)
    rMin = Math.min(rMin, radius)
    rMax = Math.max(rMax, radius)
    vMax = Math.max(vMax, speed)
  }
  return { id, states, step, rMin, rMax, vMax }
}

export const satrecOf = (t: TleRecord): SatRec => twoline2satrec(t.line1, t.line2)

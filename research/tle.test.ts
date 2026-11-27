import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { stateAtSample } from '../src/utils/screening/orbit.ts'
import { DEFAULT_OPTIONS, METHODS_V2, compareEvents, linearisationPad, screen } from '../src/utils/screening/screen.ts'
import { parseTle, satrecOf, tabulate } from './tle.ts'

const records = parseTle(readFileSync(new URL('./data/celestrak_active.tle', import.meta.url), 'utf8'))
const start = Math.ceil(Math.max(...records.map((r) => r.epoch)) / 60_000) * 60_000
const table = records
  .filter((r) => r.apogeeAlt < 2000)
  .slice(0, 600)
  .flatMap((r) => tabulate(satrecOf(r), start, 5400, 20, 0) ?? [])
  .map((o, id) => ({ ...o, id }))
const blank = () => ({ r: { x: 0, y: 0, z: 0 }, v: { x: 0, y: 0, z: 0 } })

describe('real orbits (SGP4)', () => {
  it('reads every record of the snapshot', () => {
    expect(records.length).toBeGreaterThan(10_000)
  })

  it('gives velocities that match the change of position', () => {
    const [a, b, c] = [blank(), blank(), blank()]
    stateAtSample(table[0], 0, a)
    stateAtSample(table[0], 20, b)
    stateAtSample(table[0], 40, c)
    // Central difference over ±20 s; the orbit's curvature makes it a few thousandths of a km/s short.
    expect(Math.abs((c.r.x - a.r.x) / 40 - b.v.x)).toBeLessThan(0.05)
  })

  it('refuses times that are not in the table', () => {
    expect(() => stateAtSample(table[0], 10, blank())).toThrow()
    expect(() => stateAtSample(table[0], 5420, blank())).toThrow()
  })

  it('lets every method find the same pairs as brute force', () => {
    const options = { ...DEFAULT_OPTIONS, shellPad: linearisationPad(table, 20) }
    const reference = screen('brute', table, options).events
    for (const m of METHODS_V2) expect(compareEvents(reference, screen(m, table, options).events)).toMatchObject({ missed: 0, extra: 0 })
  })
})

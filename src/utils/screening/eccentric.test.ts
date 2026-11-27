import { describe, expect, it } from 'vitest'
import { DEG, MU, R_EARTH, apogeeRadius, maxSpeed, perigeeRadius, solveKepler, stateAt, stateAtKepler, type CircularOrbit, type KeplerOrbit } from './orbit'
import { ECCENTRIC_DEBRIS, makeEccentricPopulation, makePopulation } from './population'
import { METHODS_V2, compareEvents, linearisationPad, screen, screenGrid, screenGridTyped } from './screen'

const blank = () => ({ r: { x: 0, y: 0, z: 0 }, v: { x: 0, y: 0, z: 0 } })
const norm = (v: { x: number; y: number; z: number }) => Math.hypot(v.x, v.y, v.z)

const ellipse: KeplerOrbit = { id: 0, a: R_EARTH + 900, e: 0.05, inc: 71 * DEG, raan: 0.7, argp: 1.9, m0: 0.3 }
const periodOf = (a: number) => 2 * Math.PI * Math.sqrt((a * a * a) / MU)

describe('Kepler propagation', () => {
  it('solves M = E − e·sin E', () => {
    for (const e of [0, 0.01, 0.3, 0.85]) {
      for (const M of [-3, -1, 0, 0.4, 2, 3.1]) {
        const E = solveKepler(M, e)
        expect(E - e * Math.sin(E)).toBeCloseTo(M, 10)
      }
    }
  })

  it('gives the same state as the circular formula when e = 0', () => {
    const c: CircularOrbit = { id: 0, alt: 650, inc: 53 * DEG, raan: 2.1, u0: 0.9 }
    const k: KeplerOrbit = { id: 0, a: R_EARTH + 650, e: 0, inc: c.inc, raan: c.raan, argp: 0, m0: c.u0 }
    const a = blank()
    const b = blank()
    for (const t of [0, 800, 4321]) {
      stateAt(c, t, a)
      stateAtKepler(k, t, b)
      for (const axis of ['x', 'y', 'z'] as const) {
        expect(b.r[axis]).toBeCloseTo(a.r[axis], 6)
        expect(b.v[axis]).toBeCloseTo(a.v[axis], 9)
      }
    }
  })

  it('obeys vis-viva, stays between perigee and apogee and repeats after one period', () => {
    const s = blank()
    for (let t = 0; t < 7000; t += 137) {
      stateAtKepler(ellipse, t, s)
      const r = norm(s.r)
      expect(norm(s.v) ** 2).toBeCloseTo(MU * (2 / r - 1 / ellipse.a), 8)
      expect(r).toBeGreaterThanOrEqual(perigeeRadius(ellipse) - 1e-6)
      expect(r).toBeLessThanOrEqual(apogeeRadius(ellipse) + 1e-6)
      expect(norm(s.v)).toBeLessThanOrEqual(maxSpeed(ellipse) + 1e-9)
    }
    const start = blank()
    stateAtKepler(ellipse, 0, start)
    stateAtKepler(ellipse, periodOf(ellipse.a), s)
    expect(s.r.x).toBeCloseTo(start.r.x, 5)
    expect(s.r.z).toBeCloseTo(start.r.z, 5)
  })

  it('has a velocity that matches the numerical derivative of the position', () => {
    const before = blank()
    const after = blank()
    const now = blank()
    stateAtKepler(ellipse, 999.5, before)
    stateAtKepler(ellipse, 1000.5, after)
    stateAtKepler(ellipse, 1000, now)
    expect(after.r.x - before.r.x).toBeCloseTo(now.v.x, 4)
    expect(after.r.y - before.r.y).toBeCloseTo(now.v.y, 4)
    expect(after.r.z - before.r.z).toBeCloseTo(now.v.z, 4)
  })
})

describe('eccentric catalogue', () => {
  it('changes only the debris and keeps each ellipse in the stated range', () => {
    const circular = makePopulation(400, 11)
    const eccentric = makeEccentricPopulation(400, 11)
    expect(eccentric).toHaveLength(400)
    eccentric.forEach((o, i) => {
      if (o.kind !== 'debris') return expect(o).toEqual(circular[i])
      const hp = perigeeRadius(o) - R_EARTH
      const ha = apogeeRadius(o) - R_EARTH
      expect(hp).toBeGreaterThanOrEqual(ECCENTRIC_DEBRIS.perigeeMin - 1e-6)
      expect(hp).toBeLessThanOrEqual(ECCENTRIC_DEBRIS.perigeeMax + 1e-6)
      expect(ha - hp).toBeLessThanOrEqual(ECCENTRIC_DEBRIS.spreadMax + 1e-6)
    })
  })
})

describe('all five screening methods', () => {
  const opts = { threshold: 15, window: 2400, step: 20 }

  it.each([
    ['circular', makePopulation],
    ['eccentric', makeEccentricPopulation],
  ] as const)('report exactly the brute-force pairs on %s catalogues', (_name, make) => {
    for (const seed of [21, 22, 23]) {
      const pop = make(300, seed)
      const withPad = { ...opts, shellPad: linearisationPad(pop, opts.step) }
      const reference = screen('brute', pop, withPad)
      expect(reference.events.length).toBeGreaterThan(0)
      for (const m of METHODS_V2) {
        const r = screen(m, pop, withPad)
        expect(compareEvents(reference.events, r.events)).toEqual({ recall: 1, precision: 1, missed: 0, extra: 0 })
      }
    }
  })

  it('make the typed-array grid check exactly as many pairs as the Map grid', () => {
    for (const pop of [makePopulation(600, 31), makeEccentricPopulation(600, 32)]) {
      expect(screenGridTyped(pop, opts).pairChecks).toBe(screenGrid(pop, opts).pairChecks)
    }
  })

  it('size the safety pad at a few kilometres for a 20 s step', () => {
    const pad = linearisationPad(makePopulation(200, 1), 20)
    expect(pad).toBeGreaterThan(3)
    expect(pad).toBeLessThan(4)
  })
})

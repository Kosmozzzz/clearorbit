import { describe, expect, it } from 'vitest'
import {
  CATALOGUE_SIZES,
  CLEANUP_EXAMPLE,
  DISPOSAL_EXAMPLE,
  LAUNCH_USD_PER_KG,
  RUNS_PER_DAY,
  USD_PER_CPU_HOUR,
  WINDOWS_PER_RUN,
  bruteChecks,
  cleanupRoi,
  disposalRoi,
  screeningCost, withPropagation } from './economics'
import { TARGETS } from './removal'
import { defaultState } from './storage'

const scaling = [
  { n: 8000, grid: { ms: 1500 } },
  { n: 16000, grid: { ms: 4400 } },
]

describe('7-day operational screening cost', () => {
  it('screens 112 windows per 7-day lookahead', () => {
    expect(WINDOWS_PER_RUN).toBe(112)
  })

  it('multiplies the cost per check by every window of every daily run', () => {
    const row = screeningCost(40_000, 4.5, scaling)
    const perWindowSeconds = bruteChecks(40_000) * 4.5e-9
    expect(row.bruteHoursPerDay).toBeCloseTo((perWindowSeconds * 112 * RUNS_PER_DAY) / 3600, 6)
    expect(row.bruteUsdPerYear).toBeCloseTo(row.bruteHoursPerDay * 365 * USD_PER_CPU_HOUR, 6)
  })

  it('shows the grid saving more as the catalogue grows', () => {
    const saved = CATALOGUE_SIZES.map((n) => screeningCost(n, 4.5, scaling).saved)
    expect(saved[0]).toBeGreaterThan(0.9)
    expect(saved[2]).toBeGreaterThan(saved[0])
    expect(saved[2]).toBeLessThan(1)
  })
})

describe('propellant summary', () => {
  it('uses the same example settings as the planners on the site', () => {
    const { deorbit, removal } = defaultState()
    expect({ alt: deorbit.alt, mass: deorbit.mass, area: deorbit.area, propulsion: deorbit.propulsion }).toEqual({
      alt: DISPOSAL_EXAMPLE.alt,
      mass: DISPOSAL_EXAMPLE.mass,
      area: DISPOSAL_EXAMPLE.area,
      propulsion: DISPOSAL_EXAMPLE.propulsion,
    })
    expect(deorbit.rule).toBe('fcc')
    expect(removal.order.length).toBeGreaterThan(0)
  })

  it('picks a clean-up example in one inclination band and compares it with every order', () => {
    const inclinations = CLEANUP_EXAMPLE.map((id) => TARGETS.find((t) => t.id === id)!.inc)
    expect(Math.max(...inclinations) - Math.min(...inclinations)).toBeLessThan(1)
    expect(cleanupRoi().orders).toBe(24)
  })

  it('never reports a worse choice as a saving', () => {
    for (const row of [disposalRoi(), cleanupRoi()]) {
      expect(row.chosenKg).toBeLessThanOrEqual(row.baselineKg)
      expect(row.savedKg).toBeCloseTo(row.baselineKg - row.chosenKg, 9)
      expect(row.savedLaunchUsd).toBeCloseTo(row.savedKg * LAUNCH_USD_PER_KG, 6)
      expect(row.savedPercent).toBeGreaterThanOrEqual(0)
      expect(row.savedPercent).toBeLessThan(1)
    }
  })

  it('makes the best clean-up order at least as cheap as the greedy one', () => {
    const c = cleanupRoi()
    expect(c.chosenKg).toBeLessThanOrEqual(c.greedyKg + 1e-9)
  })
})

describe('propagation cost', () => {
  it('adds the same SGP4 time to both methods', () => {
    const base = { n: 1000, bruteHoursPerDay: 10, gridHoursPerDay: 1, bruteUsdPerYear: 0, gridUsdPerYear: 0, saved: 0.9 }
    const full = withPropagation(base, 1000)
    // 1,000 objects × 270 steps × 1 µs × 336 windows a day = 90.72 s
    expect(full.bruteHoursPerDay - 10).toBeCloseTo(90.72 / 3600, 10)
    expect(full.gridHoursPerDay - 1).toBeCloseTo(90.72 / 3600, 10)
    expect(full.saved).toBeLessThan(base.saved)
  })
})

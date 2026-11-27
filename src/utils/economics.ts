/**
 * The economic argument, computed from the benchmark's own numbers and the platform's own tools.
 * Every assumption is a named constant so the research page can show it.
 */
import { planDisposal, PROPULSION } from './deorbit.ts'
import { greedyRoute, optimalRoute, routeDv, routePropellant, TARGETS } from './removal.ts'

/** One screening window of the benchmark, hours. */
export const WINDOW_HOURS = 1.5
/** Operational screening looks this far ahead, days. */
export const LOOKAHEAD_DAYS = 7
/** 90-minute windows in one full lookahead. */
export const WINDOWS_PER_RUN = (LOOKAHEAD_DAYS * 24) / WINDOW_HOURS
/** Assumption: the whole lookahead is screened again this many times a day as new orbit data arrive. */
export const RUNS_PER_DAY = 3
/** Cloud price used for the comparison, USD per CPU-hour (typical on-demand price for one vCPU). */
export const USD_PER_CPU_HOUR = 0.05
export const STEPS_PER_WINDOW = 270
/** Today's tracked catalogue, then two catalogues that also include smaller debris. */
export const CATALOGUE_SIZES = [40_000, 250_000, 1_000_000] as const
/** SpaceX rideshare list price per extra kg (checked 20 Nov 2026), USD. */
export const LAUNCH_USD_PER_KG = 7000

export interface ScalingPoint {
  n: number
  grid: { ms: number }
}

/** Brute-force pair checks in one window. */
export function bruteChecks(n: number): number {
  return ((n * (n - 1)) / 2) * STEPS_PER_WINDOW
}

/** Growth exponent of the grid's time, fitted between the two largest measured catalogues. */
export function gridExponent(scaling: readonly ScalingPoint[]): number {
  const [a, b] = scaling.slice(-2)
  return Math.log(b.grid.ms / a.grid.ms) / Math.log(b.n / a.n)
}

/** Grid time for one window at size n, ms, extrapolated with the fitted exponent from the largest measured size. */
export function gridMs(n: number, scaling: readonly ScalingPoint[]): number {
  const last = scaling[scaling.length - 1]
  return last.grid.ms * (n / last.n) ** gridExponent(scaling)
}

export interface CostRow {
  n: number
  bruteHoursPerDay: number
  gridHoursPerDay: number
  bruteUsdPerYear: number
  gridUsdPerYear: number
  /** Share of compute (and cloud cost) the grid saves, 0–1. */
  saved: number
}

/**
 * CPU-hours per day and cloud cost per year of a 7-day operational screening, for brute force and the grid.
 * Two-body positions only: SGP4 propagation and covariance would add to both, so this is a lower bound.
 */
export function screeningCost(n: number, nsPerBruteCheck: number, scaling: readonly ScalingPoint[]): CostRow {
  const windowsPerDay = WINDOWS_PER_RUN * RUNS_PER_DAY
  const bruteHoursPerDay = (bruteChecks(n) * nsPerBruteCheck * 1e-9 * windowsPerDay) / 3600
  const gridHoursPerDay = (gridMs(n, scaling) * 1e-3 * windowsPerDay) / 3600
  return {
    n,
    bruteHoursPerDay,
    gridHoursPerDay,
    bruteUsdPerYear: bruteHoursPerDay * 365 * USD_PER_CPU_HOUR,
    gridUsdPerYear: gridHoursPerDay * 365 * USD_PER_CPU_HOUR,
    saved: 1 - gridHoursPerDay / bruteHoursPerDay,
  }
}

/** Example satellite for the disposal comparison: the deorbit planner's default settings. */
export const DISPOSAL_EXAMPLE = { alt: 750, mass: 250, area: 2, ruleYears: 5, propulsion: 'hydrazine' } as const
/**
 * Example clean-up mission: four derelicts of the planner in the same sun-synchronous band (98.0–98.6°), the kind of
 * group a real mission would pick. Visiting targets in different inclinations costs tonnes of propellant.
 */
export const CLEANUP_EXAMPLE = ['T4', 'T5', 'T6', 'T7'] as const

export interface PropellantRow {
  /** Propellant for the naive or heavier option, kg. */
  baselineKg: number
  /** Propellant for the cheaper option the tool finds, kg. */
  chosenKg: number
  savedKg: number
  savedPercent: number
  /** What launching the saved propellant would have cost, USD. */
  savedLaunchUsd: number
}

/**
 * The same cost with SGP4 propagation added to both methods: every object has to be propagated at every step.
 * `nsPerState` is the time per position measured in experiment 3. Covariance is still not included.
 */
export function withPropagation(row: CostRow, nsPerState: number): CostRow {
  const hours = (row.n * STEPS_PER_WINDOW * nsPerState * 1e-9 * WINDOWS_PER_RUN * RUNS_PER_DAY) / 3600
  const bruteHoursPerDay = row.bruteHoursPerDay + hours
  const gridHoursPerDay = row.gridHoursPerDay + hours
  return {
    n: row.n,
    bruteHoursPerDay,
    gridHoursPerDay,
    bruteUsdPerYear: bruteHoursPerDay * 365 * USD_PER_CPU_HOUR,
    gridUsdPerYear: gridHoursPerDay * 365 * USD_PER_CPU_HOUR,
    saved: 1 - gridHoursPerDay / bruteHoursPerDay,
  }
}

function row(baselineKg: number, chosenKg: number): PropellantRow {
  const savedKg = baselineKg - chosenKg
  return {
    baselineKg,
    chosenKg,
    savedKg,
    savedPercent: baselineKg > 0 ? savedKg / baselineKg : 0,
    savedLaunchUsd: savedKg * LAUNCH_USD_PER_KG,
  }
}

/**
 * Disposal of the example satellite: a controlled re-entry burn against lowering the orbit just enough to meet the
 * 5-year rule. Lowering is cheaper but the re-entry is uncontrolled, which is only acceptable when the risk to people
 * on the ground is low.
 */
export function disposalRoi(): PropellantRow {
  const isp = PROPULSION.find((p) => p.id === DISPOSAL_EXAMPLE.propulsion)!.isp
  const { alt, mass, area, ruleYears } = DISPOSAL_EXAMPLE
  const plan = planDisposal(alt, { mass, area }, ruleYears, isp)
  return row(plan.reentryPropellant, plan.lowerPropellant)
}

function permutations<T>(items: readonly T[]): T[][] {
  if (items.length <= 1) return [[...items]]
  return items.flatMap((item, i) => permutations([...items.slice(0, i), ...items.slice(i + 1)]).map((rest) => [item, ...rest]))
}

/**
 * Clean-up of the example targets: the best order against an order picked at random, i.e. the average over every
 * possible order (not against a hand-picked bad one).
 */
export function cleanupRoi(): PropellantRow & { greedyKg: number; orders: number } {
  const targets = CLEANUP_EXAMPLE.map((id) => TARGETS.find((t) => t.id === id)!)
  const kg = (order: readonly (typeof targets)[number][]) => routePropellant(routeDv(order))
  const all = permutations(targets)
  const average = all.reduce((sum, order) => sum + kg(order), 0) / all.length
  return { ...row(average, kg(optimalRoute(targets))), greedyKg: kg(greedyRoute(targets)), orders: all.length }
}

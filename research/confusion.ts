/**
 * Confusion matrices of the faster methods against brute force, added up over all scenarios of an experiment.
 * Unit: one pair of objects in one scenario. "Positive" means brute force reports the pair as a close approach.
 * Brute force is the reference of the shared definition, not real-world truth.
 */
export interface StoredRun {
  catalogue?: string
  n: number
  seed: number
  method: string
  events: number
  recall: number
  precision: number
}

export interface Confusion {
  method: string
  scenarios: number
  tp: number
  fp: number
  fn: number
  tn: number
}

export function confusion(runs: readonly StoredRun[]): Confusion[] {
  const scenario = (r: StoredRun) => `${r.catalogue ?? ''}|${r.n}|${r.seed}`
  const reference = new Map(runs.filter((r) => r.method === 'brute').map((r) => [scenario(r), r.events]))
  const out = new Map<string, Confusion>()
  for (const r of runs) {
    if (r.method === 'brute') continue
    const positives = reference.get(scenario(r))
    if (positives === undefined) throw new Error(`no brute-force run for ${scenario(r)}`)
    // With no reference pairs the stored recall is 1 by convention, and 1 × 0 is still 0 true positives.
    const tp = Math.round(r.recall * positives)
    const fn = positives - tp
    const fp = r.events - tp
    const c = out.get(r.method) ?? { method: r.method, scenarios: 0, tp: 0, fp: 0, fn: 0, tn: 0 }
    c.scenarios += 1
    c.tp += tp
    c.fp += fp
    c.fn += fn
    c.tn += (r.n * (r.n - 1)) / 2 - tp - fp - fn
    out.set(r.method, c)
  }
  return [...out.values()]
}

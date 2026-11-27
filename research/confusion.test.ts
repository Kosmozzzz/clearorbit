import { describe, expect, it } from 'vitest'
import { confusion } from './confusion.ts'

describe('confusion matrix', () => {
  it('counts hits, misses, false alarms and correct rejections', () => {
    const base = { n: 10, seed: 1 }
    const [c] = confusion([
      { ...base, method: 'brute', events: 4, recall: 1, precision: 1 },
      // Finds 3 of the 4 reference pairs and reports 2 extra ones.
      { ...base, method: 'grid', events: 5, recall: 0.75, precision: 0.6 },
    ])
    expect(c).toEqual({ method: 'grid', scenarios: 1, tp: 3, fn: 1, fp: 2, tn: 45 - 6 })
  })

  it('needs the brute-force reference', () => {
    expect(() => confusion([{ n: 10, seed: 1, method: 'grid', events: 0, recall: 1, precision: 1 }])).toThrow()
  })
})

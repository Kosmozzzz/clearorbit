import { describe, expect, it } from 'vitest'
import benchmark from './results/benchmark.json' with { type: 'json' }
import { sha256OfText, textSha256 } from './hash.ts'

describe('pre-registration hash', () => {
  it('is the same with Windows and Unix line endings', () => {
    expect(sha256OfText('a\r\nb\r\n')).toBe(sha256OfText('a\nb\n'))
    expect(sha256OfText('a\nb')).not.toBe(sha256OfText('a\nc'))
  })

  it('still matches the hash stored with the experiment-1 results', () => {
    expect(textSha256(new URL('./PREREGISTRATION.md', import.meta.url))).toBe(benchmark.preregistrationSha256)
  })
})

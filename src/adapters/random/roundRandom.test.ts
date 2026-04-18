import { describe, expect, it } from 'vitest'
import { createMulberry32 } from './prng'
import { createRoundRandomness } from './roundRandom'

describe('round randomness', () => {
  it('keeps sampled duration within bounds', () => {
    const { randomness } = createRoundRandomness(
      { minMs: 4000, maxMs: 8000 },
      0.7,
      1000,
    )

    expect(randomness.durationMs).toBeGreaterThanOrEqual(4000)
    expect(randomness.durationMs).toBeLessThanOrEqual(8000)
  })

  it('creates deterministic output for a fixed seed stream', () => {
    const first = createMulberry32(123456)
    const second = createMulberry32(123456)

    expect([first(), first(), first()]).toEqual([second(), second(), second()])
  })
})

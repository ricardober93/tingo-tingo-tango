import { createMulberry32, sampleTriangular } from './prng'
import { createRoundSeed } from './entropy'
import type { RoundRandomnessMeta } from '../../domains/game/types'

interface RoundBounds {
  minMs: number
  maxMs: number
}

export function createRoundRandomness(
  bounds: RoundBounds,
  distributionMode: number,
  createdAt = Date.now(),
) {
  const seedPackage = createRoundSeed()
  const random = createMulberry32(seedPackage.seedValue)
  const normalizedSample = sampleTriangular(random, distributionMode)
  const durationMs = Math.round(
    bounds.minMs + normalizedSample * (bounds.maxMs - bounds.minMs),
  )

  const randomness: RoundRandomnessMeta = {
    ...seedPackage,
    createdAt,
    normalizedSample,
    durationMs,
    distribution: 'triangular',
  }

  return { randomness, random }
}

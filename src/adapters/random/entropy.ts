import { hashToUint32 } from './prng'
import type { SeedSource } from '../../domains/game/types'

export interface SeedPackage {
  seed: string
  seedValue: number
  seedSource: SeedSource
}

export function createRoundSeed(
  cryptoApi: Crypto | undefined = globalThis.crypto,
  now = Date.now,
  performanceNow = () => globalThis.performance?.now() ?? 0,
): SeedPackage {
  if (cryptoApi?.getRandomValues) {
    const bytes = new Uint32Array(2)
    cryptoApi.getRandomValues(bytes)
    const seedValue = (bytes[0] ^ bytes[1]) >>> 0

    return {
      seed: seedValue.toString(16).padStart(8, '0'),
      seedValue,
      seedSource: 'crypto',
    }
  }

  const seedValue = hashToUint32(`${now()}-${performanceNow().toFixed(3)}`)

  return {
    seed: seedValue.toString(16).padStart(8, '0'),
    seedValue,
    seedSource: 'time-fallback',
  }
}

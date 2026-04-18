export function hashToUint32(input: string) {
  let hash = 2166136261

  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }

  return hash >>> 0
}

export function createMulberry32(seed: number) {
  let state = seed >>> 0

  return function next() {
    state += 0x6d2b79f5

    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

export function sampleTriangular(random: () => number, mode: number) {
  const safeMode = Math.min(0.99, Math.max(0.01, mode))
  const sample = random()

  if (sample < safeMode) {
    return Math.sqrt(sample * safeMode)
  }

  return 1 - Math.sqrt((1 - sample) * (1 - safeMode))
}

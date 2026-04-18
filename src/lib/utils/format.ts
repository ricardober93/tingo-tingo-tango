export function formatSeed(seed: string) {
  return `0x${seed.slice(0, 4)}…${seed.slice(-2)}`
}

export function formatDuration(durationMs: number) {
  return `${(durationMs / 1000).toFixed(1)}s`
}

export function formatOrdinal(value: number) {
  const suffix = value === 1 ? 'st' : value === 2 ? 'nd' : value === 3 ? 'rd' : 'th'
  return `${value}${suffix}`
}

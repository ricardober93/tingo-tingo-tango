export const MIN_PLAYERS = 2
export const MAX_PLAYERS = 8
export const DEFAULT_PLAYER_NAMES = ['Avery', 'Jordan', 'Riley', 'Casey']
export const ROUND_DURATION_BOUNDS = {
  minMs: 4_500,
  maxMs: 14_000,
} as const
export const ROUND_DISTRIBUTION_MODE = 0.68
export const PREFERENCE_STORAGE_KEY = 'tingo-tingo-tango:preferences'
export const SESSION_STORAGE_KEY = 'tingo-tingo-tango:session'
export const SESSION_STORAGE_VERSION = 1
export const SESSION_RESTORE_WINDOW_MS = 1000 * 60 * 10
export const PASS_INPUT_COOLDOWN_MS = 160

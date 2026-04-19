export type GamePhase =
  | 'setup'
  | 'ready'
  | 'playing'
  | 'round-result'
  | 'session-summary'

export type AppMode = 'play' | 'portfolio'

export type SeedSource = 'crypto' | 'time-fallback'

export interface PlayerStats {
  passes: number
  survivedRounds: number
}

export interface Player {
  id: string
  name: string
  eliminated: boolean
  eliminatedAtRound: number | null
  stats: PlayerStats
}

export interface Preferences {
  audioEnabled: boolean
  hapticsEnabled: boolean
  debugEnabled: boolean
  immersiveMode: boolean
}

export interface SessionSettings {
  minPlayers: number
  maxPlayers: number
  roundDurationBounds: {
    minMs: number
    maxMs: number
  }
  distributionMode: number
}

export interface ReadyRound {
  index: number
  starterPlayerId: string
  resumedFromInterruption: boolean
}

export interface RoundRandomnessMeta {
  seed: string
  seedValue: number
  seedSource: SeedSource
  durationMs: number
  normalizedSample: number
  distribution: 'triangular'
  createdAt: number
}

export interface PlayingRound {
  index: number
  startedAt: number
  activePlayerId: string
  passCount: number
  lastPassAt: number | null
  lastPassToPlayerId: string | null
  randomness: RoundRandomnessMeta
}

export interface RoundResult {
  roundIndex: number
  eliminatedPlayerId: string
  survivingPlayerIds: string[]
  isSessionComplete: boolean
  winnerId: string | null
}

export interface SummaryRow {
  playerId: string
  name: string
  place: number
  passes: number
}

export interface SessionSummary {
  winnerId: string | null
  roundsCompleted: number
  interruptions: number
  leaderboard: SummaryRow[]
}

export interface GameState {
  phase: GamePhase
  sessionId: string
  players: Player[]
  settings: SessionSettings
  preferences: Preferences
  readyRound: ReadyRound | null
  round: PlayingRound | null
  lastResult: RoundResult | null
  summary: SessionSummary | null
  message: string
  validationError: string | null
  interruptionCount: number
}

export type PreferenceKey = keyof Preferences

export interface PersistedSessionPayload {
  version: number
  sessionId: string
  savedAt: number
  game: GameState
}

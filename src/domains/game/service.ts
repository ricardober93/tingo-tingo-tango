import {
  DEFAULT_PLAYER_NAMES,
  MAX_PLAYERS,
  MIN_PLAYERS,
  ROUND_DISTRIBUTION_MODE,
  ROUND_DURATION_BOUNDS,
  SESSION_RESTORE_WINDOW_MS,
  SESSION_STORAGE_VERSION,
} from './constants'
import { selectLeaderboard, selectNextLivingPlayerId } from './selectors'
import { hashToUint32 } from '../../adapters/random/prng'
import type {
  GameState,
  Player,
  PreferenceKey,
  PersistedSessionPayload,
  Preferences,
  ReadyRound,
  RoundRandomnessMeta,
  RoundResult,
  SessionSummary,
} from './types'

interface CryptoLike {
  randomUUID?: () => string
  getRandomValues?: <T extends ArrayBufferView>(array: T) => T
}

function createPlayer(name: string, index: number): Player {
  return {
    id: `player-${index + 1}`,
    name,
    eliminated: false,
    eliminatedAtRound: null,
    stats: {
      passes: 0,
      survivedRounds: 0,
    },
  }
}

function getNextPlayerIndex(players: Player[]) {
  return (
    players.reduce((maxValue, player) => {
      const [, numericPart = '0'] = player.id.split('-')
      return Math.max(maxValue, Number.parseInt(numericPart, 10) || 0)
    }, 0) + 1
  )
}

function createDefaultPlayers() {
  return DEFAULT_PLAYER_NAMES.map((name, index) => createPlayer(name, index))
}

export function createDefaultPreferences(): Preferences {
  return {
    audioEnabled: true,
    hapticsEnabled: true,
    debugEnabled: false,
    immersiveMode: false,
  }
}

function fallbackSessionToken(
  now: () => number = Date.now,
  performanceNow: () => number = () => globalThis.performance?.now() ?? 0,
) {
  const seedValue = hashToUint32(`${now()}-${performanceNow()}`)
  return seedValue.toString(16).padStart(8, '0')
}

export function createSessionId(
  cryptoApi: CryptoLike | undefined = globalThis.crypto as CryptoLike | undefined,
  now: () => number = Date.now,
  performanceNow: () => number = () => globalThis.performance?.now() ?? 0,
) {
  if (cryptoApi?.randomUUID) {
    return `session-${cryptoApi.randomUUID()}`
  }

  if (cryptoApi?.getRandomValues) {
    const values = cryptoApi.getRandomValues(new Uint32Array(2))
    return `session-${values[0].toString(16)}${values[1].toString(16)}`
  }

  return `session-${fallbackSessionToken(now, performanceNow)}`
}

function buildReadyRound(players: Player[], index: number, starterPlayerId?: string): ReadyRound {
  const availablePlayers = players.filter((player) => !player.eliminated)

  return {
    index,
    starterPlayerId: starterPlayerId ?? availablePlayers[0]?.id ?? '',
    resumedFromInterruption: false,
  }
}

function resetPlayerProgress(players: Player[]) {
  return players.map((player) => ({
    ...player,
    eliminated: false,
    eliminatedAtRound: null,
    stats: {
      passes: 0,
      survivedRounds: 0,
    },
  }))
}

function validatePlayers(players: Player[]) {
  const namedPlayers = players.filter((player) => player.name.trim().length > 0)

  if (namedPlayers.length < MIN_PLAYERS) {
    return `Add at least ${MIN_PLAYERS} players to start.`
  }

  if (namedPlayers.length > MAX_PLAYERS) {
    return `Use at most ${MAX_PLAYERS} players in one device session.`
  }

  return null
}

function updatePlayer(
  players: Player[],
  playerId: string,
  updater: (player: Player) => Player,
) {
  return players.map((player) => (player.id === playerId ? updater(player) : player))
}

function buildSummary(state: GameState, winnerId: string | null): SessionSummary {
  return {
    winnerId,
    roundsCompleted: state.lastResult?.roundIndex ?? 0,
    interruptions: state.interruptionCount,
    leaderboard: selectLeaderboard(state),
  }
}

function prepareNextRound(players: Player[], lastResult: RoundResult): ReadyRound {
  const nextStarterId =
    selectNextLivingPlayerId(players, lastResult.eliminatedPlayerId) ??
    lastResult.survivingPlayerIds[0] ??
    ''

  return {
    index: lastResult.roundIndex + 1,
    starterPlayerId: nextStarterId,
    resumedFromInterruption: false,
  }
}

export function createInitialGameState(
  preferences: Preferences = createDefaultPreferences(),
): GameState {
  return {
    phase: 'setup',
    sessionId: createSessionId(),
    players: createDefaultPlayers(),
    settings: {
      minPlayers: MIN_PLAYERS,
      maxPlayers: MAX_PLAYERS,
      roundDurationBounds: { ...ROUND_DURATION_BOUNDS },
      distributionMode: ROUND_DISTRIBUTION_MODE,
    },
    preferences,
    readyRound: null,
    round: null,
    lastResult: null,
    summary: null,
    message: 'Configure players and start a local session.',
    validationError: null,
    interruptionCount: 0,
  }
}

export function setPlayerName(state: GameState, playerId: string, name: string): GameState {
  return {
    ...state,
    players: updatePlayer(state.players, playerId, (player) => ({
      ...player,
      name,
    })),
    validationError: null,
  }
}

export function addPlayer(state: GameState): GameState {
  if (state.players.length >= MAX_PLAYERS) {
    return state
  }

  const nextIndex = getNextPlayerIndex(state.players)

  return {
    ...state,
    players: [...state.players, createPlayer(`Player ${nextIndex}`, nextIndex - 1)],
    validationError: null,
  }
}

export function removePlayer(state: GameState, playerId: string): GameState {
  if (state.players.length <= MIN_PLAYERS) {
    return state
  }

  return {
    ...state,
    players: state.players.filter((player) => player.id !== playerId),
    validationError: null,
  }
}

export function beginSession(state: GameState): GameState {
  const nextPlayers = resetPlayerProgress(state.players).filter(
    (player) => player.name.trim().length > 0,
  )
  const validationError = validatePlayers(nextPlayers)

  if (validationError) {
    return {
      ...state,
      validationError,
    }
  }

  return {
    ...state,
    phase: 'ready',
    sessionId: createSessionId(),
    players: nextPlayers,
    readyRound: buildReadyRound(nextPlayers, 1),
    round: null,
    lastResult: null,
    summary: null,
    validationError: null,
    interruptionCount: 0,
    message: 'Session ready. Start the hidden countdown and pass the device quickly.',
  }
}

export function startRound(
  state: GameState,
  startedAt: number,
  randomness: RoundRandomnessMeta,
): GameState {
  if (!state.readyRound) {
    return state
  }

  return {
    ...state,
    phase: 'playing',
    round: {
      index: state.readyRound.index,
      startedAt,
      activePlayerId: state.readyRound.starterPlayerId,
      passCount: 0,
      lastPassAt: null,
      lastPassToPlayerId: null,
      randomness,
    },
    readyRound: null,
    message: state.readyRound.resumedFromInterruption
      ? 'Round restored. Restart the hidden countdown cleanly.'
      : 'Round live. Pass the device before tango lands.',
  }
}

export function passTurn(state: GameState, timestamp: number): GameState {
  if (!state.round) {
    return state
  }

  const nextPlayerId = selectNextLivingPlayerId(
    state.players,
    state.round.activePlayerId,
  )

  if (!nextPlayerId) {
    return state
  }

  return {
    ...state,
    players: updatePlayer(state.players, state.round.activePlayerId, (player) => ({
      ...player,
      stats: {
        ...player.stats,
        passes: player.stats.passes + 1,
      },
    })),
    round: {
      ...state.round,
      activePlayerId: nextPlayerId,
      passCount: state.round.passCount + 1,
      lastPassAt: timestamp,
      lastPassToPlayerId: nextPlayerId,
    },
  }
}

export function triggerTango(state: GameState): GameState {
  if (!state.round) {
    return state
  }

  const eliminatedPlayerId = state.round.activePlayerId
  const players = state.players.map((player) => {
    if (player.id === eliminatedPlayerId) {
      return {
        ...player,
        eliminated: true,
        eliminatedAtRound: state.round?.index ?? null,
      }
    }

    if (!player.eliminated) {
      return {
        ...player,
        stats: {
          ...player.stats,
          survivedRounds: player.stats.survivedRounds + 1,
        },
      }
    }

    return player
  })
  const survivingPlayerIds = players
    .filter((player) => !player.eliminated)
    .map((player) => player.id)
  const winnerId = survivingPlayerIds.length === 1 ? survivingPlayerIds[0] : null
  const lastResult: RoundResult = {
    roundIndex: state.round.index,
    eliminatedPlayerId,
    survivingPlayerIds,
    isSessionComplete: Boolean(winnerId),
    winnerId,
  }

  return {
    ...state,
    phase: 'round-result',
    players,
    round: null,
    lastResult,
    message: winnerId
      ? 'Session complete. Review the summary or start again.'
      : 'Round complete. Advance to the next hidden countdown.',
  }
}

export function acknowledgeResult(state: GameState): GameState {
  if (!state.lastResult) {
    return state
  }

  if (state.lastResult.isSessionComplete) {
    const summaryState = {
      ...state,
      phase: 'session-summary' as const,
    }

    return {
      ...summaryState,
      summary: buildSummary(summaryState, state.lastResult.winnerId),
    }
  }

  return {
    ...state,
    phase: 'ready',
    readyRound: prepareNextRound(state.players, state.lastResult),
    summary: null,
    message: 'Next round ready. Hand the device to the next starter.',
  }
}

export function interruptVisibility(state: GameState): GameState {
  if (!state.round) {
    return state
  }

  return {
    ...state,
    phase: 'ready',
    readyRound: {
      index: state.round.index,
      starterPlayerId: state.round.activePlayerId,
      resumedFromInterruption: true,
    },
    round: null,
    interruptionCount: state.interruptionCount + 1,
    message: 'The round was interrupted while the tab was hidden. Restart when everyone is ready.',
  }
}

export function resetSession(state: GameState): GameState {
  return createInitialGameState(state.preferences)
}

export function updatePreference(
  state: GameState,
  key: PreferenceKey,
  value: boolean,
): GameState {
  return {
    ...state,
    preferences: {
      ...state.preferences,
      [key]: value,
    },
  }
}

export function hydratePreferences(
  state: GameState,
  preferences: Partial<Preferences>,
): GameState {
  return {
    ...state,
    preferences: {
      ...state.preferences,
      ...preferences,
    },
  }
}

export function hydrateSession(state: GameState, nextGame: GameState): GameState {
  return {
    ...nextGame,
    preferences: {
      ...nextGame.preferences,
      ...state.preferences,
    },
  }
}

export function restorePersistedSession(
  payload: PersistedSessionPayload | null,
  now = Date.now(),
): GameState | null {
  if (!payload || payload.version !== SESSION_STORAGE_VERSION) {
    return null
  }

  if (now - payload.savedAt > SESSION_RESTORE_WINDOW_MS) {
    return null
  }

  if (payload.game.phase === 'setup') {
    return null
  }

  if (payload.game.phase === 'playing' && payload.game.round) {
    const interrupted = interruptVisibility(payload.game)
    return {
      ...interrupted,
      message: 'Session restored. Restart the interrupted round when everyone is ready.',
    }
  }

  return {
    ...payload.game,
    validationError: null,
    message:
      payload.game.phase === 'ready'
        ? 'Session restored. Start the hidden countdown when everyone is ready.'
        : payload.game.phase === 'round-result'
          ? 'Session restored. Review the round result and continue.'
          : payload.game.phase === 'session-summary'
            ? 'Session restored. Review the session summary or start again.'
            : payload.game.message,
  }
}

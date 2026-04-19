import { describe, expect, it } from 'vitest'
import {
  beginSession,
  createSessionId,
  createInitialGameState,
  passTurn,
  restorePersistedSession,
  setPlayerName,
  startRound,
  triggerTango,
} from './service'
import {
  SESSION_RESTORE_WINDOW_MS,
  SESSION_STORAGE_VERSION,
} from './constants'

const sampleRandomness = {
  seed: 'deadc0de',
  seedValue: 42,
  seedSource: 'crypto' as const,
  durationMs: 6000,
  normalizedSample: 0.52,
  distribution: 'triangular' as const,
  createdAt: 1,
}

describe('game service', () => {
  it('creates a valid ready state from setup', () => {
    const state = createInitialGameState()
    const nextState = beginSession(state)

    expect(nextState.phase).toBe('ready')
    expect(nextState.readyRound?.index).toBe(1)
    expect(nextState.players).toHaveLength(4)
  })

  it('moves through pass and tango flow', () => {
    const initialState = beginSession(createInitialGameState())
    const playingState = startRound(initialState, 100, sampleRandomness)
    const afterPass = passTurn(playingState, 200)
    const afterTango = triggerTango(afterPass)

    expect(afterPass.round?.passCount).toBe(1)
    expect(afterTango.phase).toBe('round-result')
    expect(afterTango.lastResult?.eliminatedPlayerId).toBe(afterPass.round?.activePlayerId)
  })

  it('prevents invalid session start when fewer than two named players remain', () => {
    let state = createInitialGameState()
    state = setPlayerName(state, 'player-2', '')
    state = setPlayerName(state, 'player-3', '')
    state = setPlayerName(state, 'player-4', '')

    const nextState = beginSession(state)

    expect(nextState.phase).toBe('setup')
    expect(nextState.validationError).toContain('Add at least')
  })

  it('creates crypto-backed session ids and falls back when crypto is unavailable', () => {
    expect(createSessionId({ randomUUID: () => 'abc-123' })).toBe('session-abc-123')
    expect(createSessionId({}, () => 10, () => 20)).toBe('session-c9548b11')
  })

  it('restores an in-progress round as a ready restart state', () => {
    const readyState = beginSession(createInitialGameState())
    const playingState = startRound(readyState, 100, sampleRandomness)
    const restored = restorePersistedSession(
      {
        version: SESSION_STORAGE_VERSION,
        sessionId: playingState.sessionId,
        savedAt: 1_000,
        game: playingState,
      },
      2_000,
    )

    expect(restored?.phase).toBe('ready')
    expect(restored?.readyRound?.resumedFromInterruption).toBe(true)
    expect(restored?.readyRound?.starterPlayerId).toBe(playingState.round?.activePlayerId)
    expect(restored?.interruptionCount).toBe(1)
  })

  it('rejects stale persisted sessions', () => {
    const readyState = beginSession(createInitialGameState())

    const restored = restorePersistedSession(
      {
        version: SESSION_STORAGE_VERSION,
        sessionId: readyState.sessionId,
        savedAt: 1_000,
        game: readyState,
      },
      1_000 + SESSION_RESTORE_WINDOW_MS + 1,
    )

    expect(restored).toBeNull()
  })
})

import { describe, expect, it } from 'vitest'
import { SESSION_STORAGE_VERSION } from '../../domains/game/constants'
import {
  clearPersistedSession,
  loadPersistedSession,
  savePersistedSession,
} from './sessionStorage'

function createMemoryStorage() {
  const values = new Map<string, string>()

  return {
    getItem(key: string) {
      return values.get(key) ?? null
    },
    setItem(key: string, value: string) {
      values.set(key, value)
    },
    removeItem(key: string) {
      values.delete(key)
    },
  }
}

describe('session storage adapter', () => {
  it('saves, loads, and clears a versioned payload', () => {
    const storage = createMemoryStorage()

    savePersistedSession(
      {
        sessionId: 'session-1',
        savedAt: 100,
        game: {
          phase: 'ready',
          sessionId: 'session-1',
          players: [],
          settings: {
            minPlayers: 2,
            maxPlayers: 8,
            roundDurationBounds: { minMs: 1000, maxMs: 2000 },
            distributionMode: 0.5,
          },
          preferences: {
            audioEnabled: true,
            hapticsEnabled: true,
            debugEnabled: false,
            immersiveMode: false,
          },
          readyRound: {
            index: 1,
            starterPlayerId: 'player-1',
            resumedFromInterruption: false,
          },
          round: null,
          lastResult: null,
          summary: null,
          message: 'Ready.',
          validationError: null,
          interruptionCount: 0,
        },
      },
      storage,
    )

    const loaded = loadPersistedSession(storage)

    expect(loaded?.version).toBe(SESSION_STORAGE_VERSION)
    expect(loaded?.sessionId).toBe('session-1')

    clearPersistedSession(storage)

    expect(loadPersistedSession(storage)).toBeNull()
  })
})

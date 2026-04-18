import { describe, expect, it } from 'vitest'
import {
  beginSession,
  createInitialGameState,
  setPlayerName,
  passTurn,
  startRound,
  triggerTango,
} from './service'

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
})

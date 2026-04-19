import { describe, expect, it } from 'vitest'
import { useGameSessionStore } from './store'

describe('game session store contract', () => {
  it('keeps frame-local playback data out of the global store', () => {
    const state = useGameSessionStore.getState()

    expect(state).not.toHaveProperty('now')
    expect(state).not.toHaveProperty('audioLevel')
    expect(state).toHaveProperty('appMode', 'play')
  })
})

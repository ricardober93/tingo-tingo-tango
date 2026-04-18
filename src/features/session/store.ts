import { create } from 'zustand'
import {
  acknowledgeResult,
  addPlayer,
  beginSession,
  createInitialGameState,
  hydratePreferences,
  interruptVisibility,
  passTurn,
  removePlayer,
  resetSession,
  setPlayerName,
  startRound,
  triggerTango,
  updatePreference,
} from '../../domains/game/service'
import type {
  GameState,
  PreferenceKey,
  Preferences,
  RoundRandomnessMeta,
} from '../../domains/game/types'

interface CapabilityState {
  audioSupported: boolean
  audioReady: boolean
  hapticsSupported: boolean
  visibilitySupported: boolean
  wakeLockSupported: boolean
  wakeLockActive: boolean
  fullscreenSupported: boolean
  fullscreenActive: boolean
  storageAvailable: boolean
}

interface GameSessionActions {
  setPlayerName: (playerId: string, name: string) => void
  addPlayer: () => void
  removePlayer: (playerId: string) => void
  beginSession: () => void
  startRound: (startedAt: number, randomness: RoundRandomnessMeta) => void
  passToken: (timestamp: number) => void
  tango: () => void
  acknowledgeResult: () => void
  interruptVisibility: () => void
  resetSession: () => void
  updatePreference: (key: PreferenceKey, value: boolean) => void
  hydratePreferences: (preferences: Partial<Preferences>) => void
  setNow: (now: number) => void
  setAudioLevel: (audioLevel: number) => void
  setCapabilities: (patch: Partial<CapabilityState>) => void
}

interface GameSessionStore {
  game: GameState
  now: number
  audioLevel: number
  capabilities: CapabilityState
  actions: GameSessionActions
}

export const useGameSessionStore = create<GameSessionStore>((set) => ({
  game: createInitialGameState(),
  now: Date.now(),
  audioLevel: 0,
  capabilities: {
    audioSupported: false,
    audioReady: false,
    hapticsSupported: false,
    visibilitySupported: false,
    wakeLockSupported: false,
    wakeLockActive: false,
    fullscreenSupported: false,
    fullscreenActive: false,
    storageAvailable: false,
  },
  actions: {
    setPlayerName(playerId, name) {
      set((state) => ({ game: setPlayerName(state.game, playerId, name) }))
    },
    addPlayer() {
      set((state) => ({ game: addPlayer(state.game) }))
    },
    removePlayer(playerId) {
      set((state) => ({ game: removePlayer(state.game, playerId) }))
    },
    beginSession() {
      set((state) => ({ game: beginSession(state.game) }))
    },
    startRound(startedAt, randomness) {
      set((state) => ({
        game: startRound(state.game, startedAt, randomness),
        now: startedAt,
      }))
    },
    passToken(timestamp) {
      set((state) => ({
        game: passTurn(state.game, timestamp),
        now: timestamp,
      }))
    },
    tango() {
      set((state) => ({ game: triggerTango(state.game) }))
    },
    acknowledgeResult() {
      set((state) => ({ game: acknowledgeResult(state.game) }))
    },
    interruptVisibility() {
      set((state) => ({ game: interruptVisibility(state.game) }))
    },
    resetSession() {
      set((state) => ({ game: resetSession(state.game), now: Date.now() }))
    },
    updatePreference(key, value) {
      set((state) => ({
        game: updatePreference(state.game, key, value),
      }))
    },
    hydratePreferences(preferences) {
      set((state) => ({
        game: hydratePreferences(state.game, preferences),
      }))
    },
    setNow(now) {
      set({ now })
    },
    setAudioLevel(audioLevel) {
      set({ audioLevel })
    },
    setCapabilities(patch) {
      set((state) => ({
        capabilities: {
          ...state.capabilities,
          ...patch,
        },
      }))
    },
  },
}))

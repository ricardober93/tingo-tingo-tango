import { useEffect, useMemo, useRef, useState } from 'react'
import type { AudioEngine } from '../../adapters/audio/audioEngine'
import { createAudioEngine } from '../../adapters/audio/audioEngine'
import { createFullscreenAdapter } from '../../adapters/browser/fullscreen'
import { createHapticsAdapter } from '../../adapters/browser/haptics'
import { createVisibilityAdapter } from '../../adapters/browser/visibility'
import { createWakeLockAdapter } from '../../adapters/browser/wakeLock'
import { createRoundRandomness } from '../../adapters/random/roundRandom'
import {
  isStorageAvailable,
  loadPreferences,
  savePreferences,
} from '../../adapters/storage/preferencesStorage'
import {
  clearPersistedSession,
  loadPersistedSession,
  savePersistedSession,
} from '../../adapters/storage/sessionStorage'
import { PASS_INPUT_COOLDOWN_MS } from '../../domains/game/constants'
import { restorePersistedSession } from '../../domains/game/service'
import {
  selectCanPass,
  selectCanStartRound,
  selectCurrentPlayer,
  selectReadyStarter,
  selectSessionMetrics,
} from '../../domains/game/selectors'
import { useGameSessionStore } from './store'

export interface SessionPlaybackController {
  audioEngine: AudioEngine
  onRoundElapsed: () => void
}

export function useGameSession() {
  const game = useGameSessionStore((state) => state.game)
  const appMode = useGameSessionStore((state) => state.appMode)
  const capabilities = useGameSessionStore((state) => state.capabilities)
  const actions = useGameSessionStore((state) => state.actions)

  const [audioEngine] = useState(() => createAudioEngine())
  const visibilityAdapterRef = useRef(createVisibilityAdapter())
  const hapticsAdapterRef = useRef(createHapticsAdapter())
  const wakeLockAdapterRef = useRef(createWakeLockAdapter())
  const fullscreenAdapterRef = useRef(createFullscreenAdapter())
  const gameRef = useRef(game)
  const passCooldownRef = useRef(0)
  const storageAvailableRef = useRef(false)

  useEffect(() => {
    gameRef.current = game
  }, [game])

  const currentPlayer = selectCurrentPlayer(game)
  const readyStarter = selectReadyStarter(game)
  const sessionMetrics = selectSessionMetrics(game)
  const canStartRound = selectCanStartRound(game)
  const canPass = selectCanPass(game)

  useEffect(() => {
    const storageAvailable = isStorageAvailable()
    storageAvailableRef.current = storageAvailable
    const storedPreferences = loadPreferences()
    const restoredGame = storageAvailable
      ? restorePersistedSession(loadPersistedSession())
      : null

    if (storedPreferences) {
      actions.hydratePreferences(storedPreferences)
    }

    if (restoredGame) {
      actions.hydrateSession(restoredGame)
    }

    actions.setCapabilities({
      audioSupported: audioEngine.supported,
      hapticsSupported: hapticsAdapterRef.current.supported,
      visibilitySupported: visibilityAdapterRef.current.supported,
      wakeLockSupported: wakeLockAdapterRef.current.supported,
      fullscreenSupported: fullscreenAdapterRef.current.supported,
      storageAvailable,
    })
  }, [actions, audioEngine])

  useEffect(() => {
    savePreferences(game.preferences)
    audioEngine.setEnabled(game.preferences.audioEnabled)
  }, [audioEngine, game.preferences])

  useEffect(() => {
    if (!storageAvailableRef.current) {
      return
    }

    if (game.phase === 'setup') {
      clearPersistedSession()
      return
    }

    savePersistedSession({
      sessionId: game.sessionId,
      savedAt: Date.now(),
      game,
    })
  }, [game])

  useEffect(() => {
    const unsubscribe = visibilityAdapterRef.current.onVisibilityChange((hidden) => {
      const currentGame = gameRef.current
      if (!hidden || currentGame.phase !== 'playing') {
        return
      }

      actions.interruptVisibility()
      void wakeLockAdapterRef.current.release().finally(() => {
        actions.setCapabilities({
          wakeLockActive: false,
          fullscreenActive: fullscreenAdapterRef.current.isActive(),
        })
      })
    })

    return unsubscribe
  }, [actions])

  useEffect(() => {
    const wakeLockAdapter = wakeLockAdapterRef.current

    return () => {
      audioEngine.dispose()
      void wakeLockAdapter.release()
    }
  }, [audioEngine])

  async function toggleImmersive(nextValue: boolean) {
    actions.updatePreference('immersiveMode', nextValue)

    if (!nextValue) {
      await wakeLockAdapterRef.current.release()
      if (fullscreenAdapterRef.current.isActive()) {
        await fullscreenAdapterRef.current.exit()
      }

      actions.setCapabilities({
        wakeLockActive: false,
        fullscreenActive: false,
      })
      return
    }

    const wakeLockActive = await wakeLockAdapterRef.current.request()
    let fullscreenActive = fullscreenAdapterRef.current.isActive()

    if (!fullscreenActive && fullscreenAdapterRef.current.supported) {
      fullscreenActive = await fullscreenAdapterRef.current.enter()
    }

    actions.setCapabilities({
      wakeLockActive,
      fullscreenActive,
    })
  }

  const playback = useMemo(
    () =>
      ({
        audioEngine,
        onRoundElapsed() {
          const currentGame = gameRef.current
          if (currentGame.phase !== 'playing' || !currentGame.round) {
            return
          }

          actions.tango()
          audioEngine.playTango()

          if (currentGame.preferences.hapticsEnabled) {
            hapticsAdapterRef.current.vibrate([100, 40, 160])
          }
        },
      }) satisfies SessionPlaybackController,
    [actions, audioEngine],
  )

  return {
    game,
    appMode,
    capabilities,
    currentPlayer,
    readyStarter,
    sessionMetrics,
    canStartRound,
    canPass,
    playback,
    setAppMode: actions.setAppMode,
    setPlayerName: actions.setPlayerName,
    addPlayer: actions.addPlayer,
    removePlayer: actions.removePlayer,
    beginSession: actions.beginSession,
    acknowledgeResult: actions.acknowledgeResult,
    resetSession: actions.resetSession,
    async startRound() {
      const startedAt = Date.now()

      if (game.preferences.audioEnabled) {
        const ready = await audioEngine.ensureReady()
        actions.setCapabilities({
          audioReady: ready,
          audioSupported: audioEngine.supported,
        })
      }

      if (game.preferences.immersiveMode) {
        await toggleImmersive(true)
      }

      const { randomness } = createRoundRandomness(
        game.settings.roundDurationBounds,
        game.settings.distributionMode,
        startedAt,
      )

      actions.startRound(startedAt, randomness)
    },
    passToken() {
      const currentGame = gameRef.current
      if (currentGame.phase !== 'playing' || !currentGame.round) {
        return
      }

      const timestamp = Date.now()
      if (timestamp - passCooldownRef.current < PASS_INPUT_COOLDOWN_MS) {
        return
      }
      passCooldownRef.current = timestamp

      actions.passToken(timestamp)
      const progress = Math.max(
        0,
        Math.min(
          1,
          (timestamp - currentGame.round.startedAt) /
            currentGame.round.randomness.durationMs,
        ),
      )
      audioEngine.playPass(0.35 + progress * 0.65)

      if (currentGame.preferences.hapticsEnabled) {
        hapticsAdapterRef.current.vibrate(14)
      }
    },
    togglePreference(key: 'audioEnabled' | 'hapticsEnabled' | 'debugEnabled', value: boolean) {
      actions.updatePreference(key, value)
    },
    toggleImmersive,
  }
}

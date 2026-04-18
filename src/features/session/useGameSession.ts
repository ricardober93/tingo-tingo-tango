import { useEffect, useEffectEvent, useMemo, useRef } from 'react'
import { createAudioEngine } from '../../adapters/audio/audioEngine'
import { createFullscreenAdapter } from '../../adapters/browser/fullscreen'
import { createHapticsAdapter } from '../../adapters/browser/haptics'
import { createVisibilityAdapter } from '../../adapters/browser/visibility'
import { createWakeLockAdapter } from '../../adapters/browser/wakeLock'
import { createRoundRandomness } from '../../adapters/random/roundRandom'
import {
  loadPreferences,
  savePreferences,
} from '../../adapters/storage/preferencesStorage'
import {
  selectCanPass,
  selectCanStartRound,
  selectCurrentPlayer,
  selectLeaderboard,
  selectReadyStarter,
  selectRoundTension,
  selectSessionMetrics,
} from '../../domains/game/selectors'
import { useGameSessionStore } from './store'

export function useGameSession() {
  const game = useGameSessionStore((state) => state.game)
  const now = useGameSessionStore((state) => state.now)
  const audioLevel = useGameSessionStore((state) => state.audioLevel)
  const capabilities = useGameSessionStore((state) => state.capabilities)
  const actions = useGameSessionStore((state) => state.actions)

  const audioEngineRef = useRef(createAudioEngine())
  const visibilityAdapterRef = useRef(createVisibilityAdapter())
  const hapticsAdapterRef = useRef(createHapticsAdapter())
  const wakeLockAdapterRef = useRef(createWakeLockAdapter())
  const fullscreenAdapterRef = useRef(createFullscreenAdapter())
  const gameRef = useRef(game)

  useEffect(() => {
    gameRef.current = game
  }, [game])

  const tension = selectRoundTension(game, now)
  const roundStartedAt = game.round?.startedAt ?? null
  const roundDurationMs = game.round?.randomness.durationMs ?? null
  const currentPlayer = selectCurrentPlayer(game)
  const readyStarter = selectReadyStarter(game)
  const leaderboard = useMemo(() => selectLeaderboard(game), [game])
  const sessionMetrics = useMemo(() => selectSessionMetrics(game), [game])
  const canStartRound = selectCanStartRound(game)
  const canPass = selectCanPass(game)

  useEffect(() => {
    const storedPreferences = loadPreferences()
    if (storedPreferences) {
      actions.hydratePreferences(storedPreferences)
    }

    actions.setCapabilities({
      audioSupported: audioEngineRef.current.supported,
      hapticsSupported: hapticsAdapterRef.current.supported,
      visibilitySupported: visibilityAdapterRef.current.supported,
      wakeLockSupported: wakeLockAdapterRef.current.supported,
      fullscreenSupported: fullscreenAdapterRef.current.supported,
      storageAvailable: true,
    })
  }, [actions])

  useEffect(() => {
    savePreferences(game.preferences)
    audioEngineRef.current.setEnabled(game.preferences.audioEnabled)
  }, [actions, game.preferences])

  const handleTango = useEffectEvent(() => {
    actions.tango()
    audioEngineRef.current.playTango()

    if (game.preferences.hapticsEnabled) {
      hapticsAdapterRef.current.vibrate([100, 40, 160])
    }
  })

  useEffect(() => {
    if (game.phase !== 'playing' || roundStartedAt === null || roundDurationMs === null) {
      return
    }
    const timeoutDelay = Math.max(0, roundStartedAt + roundDurationMs - Date.now())

    const timeoutId = window.setTimeout(() => {
      handleTango()
    }, timeoutDelay)

    let animationFrameId = window.requestAnimationFrame(function loop() {
      const frameNow = Date.now()
      actions.setNow(frameNow)
      const currentGame = gameRef.current
      const progress =
        currentGame.phase === 'playing' && currentGame.round
          ? selectRoundTension(currentGame, frameNow)
          : 0

      audioEngineRef.current.syncTension(progress, currentGame.phase === 'playing')
      actions.setAudioLevel(audioEngineRef.current.getLevel())
      animationFrameId = window.requestAnimationFrame(loop)
    })

    return () => {
      window.clearTimeout(timeoutId)
      window.cancelAnimationFrame(animationFrameId)
    }
  }, [actions, game.phase, roundDurationMs, roundStartedAt])

  const handleVisibilityChange = useEffectEvent(async (hidden: boolean) => {
    if (!hidden || game.phase !== 'playing') {
      return
    }

    actions.interruptVisibility()
    await wakeLockAdapterRef.current.release()
    actions.setCapabilities({
      wakeLockActive: false,
      fullscreenActive: fullscreenAdapterRef.current.isActive(),
    })
  })

  useEffect(() => {
    return visibilityAdapterRef.current.onVisibilityChange((hidden) => {
      void handleVisibilityChange(hidden)
    })
  }, [])

  useEffect(() => {
    const audioEngine = audioEngineRef.current
    const wakeLockAdapter = wakeLockAdapterRef.current

    return () => {
      audioEngine.dispose()
      void wakeLockAdapter.release()
    }
  }, [])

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

  return {
    game,
    now,
    audioLevel,
    tension,
    progressPercent: Math.round(tension * 100),
    currentPlayer,
    readyStarter,
    leaderboard,
    sessionMetrics,
    canStartRound,
    canPass,
    capabilities,
    setPlayerName: actions.setPlayerName,
    addPlayer: actions.addPlayer,
    removePlayer: actions.removePlayer,
    beginSession: actions.beginSession,
    acknowledgeResult: actions.acknowledgeResult,
    resetSession: actions.resetSession,
    async startRound() {
      const startedAt = Date.now()

      if (game.preferences.audioEnabled) {
        const ready = await audioEngineRef.current.ensureReady()
        actions.setCapabilities({
          audioReady: ready,
          audioSupported: audioEngineRef.current.supported,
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
      const timestamp = Date.now()
      actions.passToken(timestamp)
      audioEngineRef.current.playPass(0.35 + tension * 0.65)

      if (game.preferences.hapticsEnabled) {
        hapticsAdapterRef.current.vibrate(14)
      }
    },
    togglePreference(key: 'audioEnabled' | 'hapticsEnabled' | 'debugEnabled', value: boolean) {
      actions.updatePreference(key, value)
    },
    toggleImmersive,
  }
}

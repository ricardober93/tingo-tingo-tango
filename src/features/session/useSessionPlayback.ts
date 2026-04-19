import { useEffect, useEffectEvent, useState } from 'react'
import type { GamePhase, PlayingRound } from '../../domains/game/types'
import type { SessionPlaybackController } from './useGameSession'

interface SessionPlaybackInput {
  phase: GamePhase
  round: PlayingRound | null
  controller: SessionPlaybackController
}

interface PlaybackFrame {
  tension: number
  audioLevel: number
}

export function useSessionPlayback({
  phase,
  round,
  controller,
}: SessionPlaybackInput) {
  const [frame, setFrame] = useState<PlaybackFrame>({
    tension: 0,
    audioLevel: 0,
  })

  const updateFrame = useEffectEvent((frameNow: number) => {
    if (phase !== 'playing' || !round) {
      controller.audioEngine.syncTension(0, false)
      setFrame({ tension: 0, audioLevel: controller.audioEngine.getLevel() })
      return
    }

    const tension = Math.max(
      0,
      Math.min(1, (frameNow - round.startedAt) / round.randomness.durationMs),
    )

    controller.audioEngine.syncTension(tension, true)
    setFrame({
      tension,
      audioLevel: controller.audioEngine.getLevel(),
    })
  })

  useEffect(() => {
    if (phase !== 'playing' || !round) {
      controller.audioEngine.syncTension(0, false)
      setFrame({ tension: 0, audioLevel: controller.audioEngine.getLevel() })
      return
    }

    const timeoutDelay = Math.max(
      0,
      round.startedAt + round.randomness.durationMs - Date.now(),
    )

    const timeoutId = window.setTimeout(() => {
      controller.onRoundElapsed()
    }, timeoutDelay)

    let animationFrameId = window.requestAnimationFrame(function loop() {
      updateFrame(Date.now())
      animationFrameId = window.requestAnimationFrame(loop)
    })

    return () => {
      window.clearTimeout(timeoutId)
      window.cancelAnimationFrame(animationFrameId)
    }
  }, [controller, phase, round])

  return {
    tension: frame.tension,
    audioLevel: frame.audioLevel,
    progressPercent: Math.round(frame.tension * 100),
  }
}

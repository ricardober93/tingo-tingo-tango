import { useEffect, useRef } from 'react'
import type { GamePhase } from '../../domains/game/types'
import { useReducedMotion } from './useReducedMotion'

interface StageMotionInput {
  phase: GamePhase
  passCount: number
  resultRoundIndex: number
}

export function useStageMotion({
  phase,
  passCount,
  resultRoundIndex,
}: StageMotionInput) {
  const haloRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (phase !== 'playing' || reducedMotion) {
      return
    }

    haloRef.current?.animate(
      [
        { transform: 'scale(0.94)', opacity: 0.45 },
        { transform: 'scale(1)', opacity: 0.92 },
      ],
      {
        duration: 280,
        easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    )
    contentRef.current?.animate(
      [
        { transform: 'translateY(10px)', opacity: 0.72 },
        { transform: 'translateY(0)', opacity: 1 },
      ],
      {
        duration: 220,
        easing: 'ease-out',
      },
    )
  }, [passCount, phase, reducedMotion])

  useEffect(() => {
    if ((phase !== 'round-result' && phase !== 'session-summary') || reducedMotion) {
      return
    }

    haloRef.current?.animate(
      [
        { transform: 'scale(0.88)', opacity: 0.28, filter: 'blur(10px)' },
        { transform: 'scale(1.08)', opacity: 1, filter: 'blur(0px)' },
        { transform: 'scale(1)', opacity: 0.9, filter: 'blur(2px)' },
      ],
      {
        duration: 720,
        easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
      },
    )
  }, [phase, reducedMotion, resultRoundIndex])

  return { haloRef, contentRef }
}

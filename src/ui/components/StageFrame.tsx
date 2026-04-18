import { useStageMotion } from '../../features/session/useStageMotion'
import type { GamePhase } from '../../domains/game/types'

interface StageFrameProps {
  phase: GamePhase
  passCount: number
  resultRoundIndex: number
  tension: number
  audioLevel: number
  children: React.ReactNode
}

export function StageFrame({
  phase,
  passCount,
  resultRoundIndex,
  tension,
  audioLevel,
  children,
}: StageFrameProps) {
  const { haloRef, contentRef } = useStageMotion({
    phase,
    passCount,
    resultRoundIndex,
  })

  return (
    <section className="stage" data-phase={phase}>
      <div
        ref={haloRef}
        className="stage__halo"
        style={
          {
            '--stage-tension': tension.toFixed(3),
            '--stage-audio': audioLevel.toFixed(3),
          } as React.CSSProperties
        }
      />
      <div className="stage__grid" aria-hidden="true" />
      <div ref={contentRef} className="stage__content">
        {children}
      </div>
    </section>
  )
}

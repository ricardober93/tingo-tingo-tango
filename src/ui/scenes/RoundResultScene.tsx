import type { Player, RoundResult } from '../../domains/game/types'

interface RoundResultSceneProps {
  result: RoundResult
  eliminatedPlayer: Player | null
  winner: Player | null
  onContinue: () => void
}

export function RoundResultScene({
  result,
  eliminatedPlayer,
  winner,
  onContinue,
}: RoundResultSceneProps) {
  return (
    <div className="scene scene--result">
      <p className="eyebrow">Round {result.roundIndex}</p>
      <h1>TANGO</h1>
      <p className="scene__lede">
        {result.isSessionComplete
          ? `${eliminatedPlayer?.name ?? 'Player'} quedó fuera. ${winner?.name ?? 'Ganador'} es la última persona en pie.`
          : `${eliminatedPlayer?.name ?? 'Player'} quedó fuera. ${result.survivingPlayerIds.length} jugadores siguen en rotación.`}
      </p>
      <button type="button" className="button" onClick={onContinue}>
        {result.isSessionComplete ? 'Ver resumen y penitencias' : 'Preparar siguiente ronda'}
      </button>
    </div>
  )
}

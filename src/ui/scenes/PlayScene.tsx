import type { Player } from '../../domains/game/types'

interface PlaySceneProps {
  roundIndex: number
  currentPlayer: Player | null
  passCount: number
  progressPercent: number
  onPass: () => void
}

export function PlayScene({
  roundIndex,
  currentPlayer,
  passCount,
  progressPercent,
  onPass,
}: PlaySceneProps) {
  return (
    <div className="scene scene--play">
      <p className="eyebrow">Round {roundIndex}</p>
      <div className="meter">
        <span>Tension</span>
        <div className="meter__track">
          <div className="meter__fill" style={{ width: `${progressPercent}%` }} />
        </div>
        <strong className="meter__value">{progressPercent}%</strong>
      </div>
      <h1>{currentPlayer?.name ?? 'Pass'}</h1>
      <p className="scene__lede">
        Pases: {passCount}. El juego canta <strong>tingo, tingo</strong> mientras sube la
        barra y remata con <strong>tango</strong> al final.
      </p>
      <button type="button" className="button button--danger" onClick={onPass}>
        Pass the device
      </button>
    </div>
  )
}

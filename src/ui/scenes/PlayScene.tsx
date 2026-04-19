import type { Player } from '../../domains/game/types'

interface PlaySceneProps {
  roundIndex: number
  currentPlayer: Player | null
  passCount: number
  progressPercent: number
  canPass: boolean
  onPass: () => void
}

export function PlayScene({
  roundIndex,
  currentPlayer,
  passCount,
  progressPercent,
  canPass,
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
        {passCount} passes so far. The game whispers <strong>tingo</strong> as the
        tension rises and lands on <strong>tango</strong> without warning.
      </p>
      <button
        type="button"
        className="button button--danger"
        onClick={onPass}
        disabled={!canPass}
        aria-disabled={!canPass}
      >
        Pass the device
      </button>
    </div>
  )
}

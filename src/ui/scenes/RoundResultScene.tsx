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
          ? `${eliminatedPlayer?.name ?? 'A player'} is out. ${winner?.name ?? 'The winner'} is the last player standing.`
          : `${eliminatedPlayer?.name ?? 'A player'} is out. ${result.survivingPlayerIds.length} players remain in the rotation.`}
      </p>
      <button type="button" className="button" onClick={onContinue}>
        {result.isSessionComplete ? 'Review the summary' : 'Prepare the next round'}
      </button>
    </div>
  )
}

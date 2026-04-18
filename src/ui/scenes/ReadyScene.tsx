import type { Player } from '../../domains/game/types'

interface ReadySceneProps {
  roundIndex: number
  starter: Player | null
  resumedFromInterruption: boolean
  onStartRound: () => void | Promise<void>
}

export function ReadyScene({
  roundIndex,
  starter,
  resumedFromInterruption,
  onStartRound,
}: ReadySceneProps) {
  return (
    <div className="scene">
      <p className="eyebrow">Round {roundIndex}</p>
      <h1>{resumedFromInterruption ? 'Round reset.' : 'Everyone ready.'}</h1>
      <p className="scene__lede">
        {resumedFromInterruption
          ? 'The tab was hidden, so the timing was discarded. Restart the round cleanly.'
          : `${starter?.name ?? 'The first player'} starts with the device. Timing stays hidden.`}
      </p>
      <button type="button" className="button" onClick={onStartRound}>
        Start hidden countdown
      </button>
    </div>
  )
}

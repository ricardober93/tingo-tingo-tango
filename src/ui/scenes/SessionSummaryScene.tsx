import { buildPenaltyList } from '../../lib/utils/penalties'
import { formatOrdinal } from '../../lib/utils/format'
import type { SessionSummary } from '../../domains/game/types'

interface SessionSummarySceneProps {
  summary: SessionSummary
  onRestart: () => void
}

export function SessionSummaryScene({ summary, onRestart }: SessionSummarySceneProps) {
  const penalties = buildPenaltyList(summary)

  return (
    <div className="scene">
      <p className="eyebrow">Session summary</p>
      <h1>Round flow complete.</h1>
      <p className="scene__lede">
        {summary.roundsCompleted} rounds, {summary.interruptions} visibility interrupts, one
        deterministic trail of random timing decisions.
      </p>

      <ol className="summary-list">
        {summary.leaderboard.map((entry) => (
          <li key={entry.playerId}>
            <span>{formatOrdinal(entry.place)}</span>
            <strong>{entry.name}</strong>
            <span>{entry.passes} passes</span>
          </li>
        ))}
      </ol>

      <section className="penalties">
        <p className="eyebrow">Penitencias finales</p>
        <ul className="penalties__list">
          {penalties.map((penalty) => (
            <li key={penalty}>{penalty}</li>
          ))}
        </ul>
      </section>

      <button type="button" className="button" onClick={onRestart}>
        Start new session
      </button>
    </div>
  )
}
